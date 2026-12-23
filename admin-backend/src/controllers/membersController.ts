import { Response } from 'express';
import { env } from '../config/env.js';
import { AdminAuditLog } from '../models/AdminAuditLog.js';
import { AdminRequest } from '../middleware/adminAuth.js';

export interface AllowlistedMember {
  userId: string;
  name: string;
  age: number | null;
  accountStatus: 'active' | 'inactive';
  joinedDate: string;
}

/**
 * Fetches strictly allowlisted member directory records from the restricted
 * internal member service. No documents, Drive files, passwords, emails, or
 * checklists ever enter the administrator backend.
 */
export async function listRestrictedMembers(req: AdminRequest, res: Response): Promise<void> {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const status =
    req.query.status === 'active' || req.query.status === 'inactive' ? req.query.status : '';

  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (status) params.set('status', status);

  const url = `${env.memberServiceUrl}/api/internal/members${params.toString() ? `?${params.toString()}` : ''}`;

  try {
    const upstream = await fetch(url, {
      headers: {
        'x-internal-service-key': env.internalServiceSecret,
      },
    });

    if (!upstream.ok) {
      await AdminAuditLog.create({
        adminId: req.admin!._id,
        username: req.admin!.username,
        action: 'VIEW_MEMBER_DIRECTORY',
        result: 'error',
        ipAddress: req.ip,
        detail: `Upstream member service returned ${upstream.status}`,
      });
      res.status(502).json({
        success: false,
        error: { code: 'MEMBER_SERVICE_UNAVAILABLE', message: 'Member directory service unavailable.' },
      });
      return;
    }

    const payload = (await upstream.json()) as {
      data?: {
        stats?: { totalMembers: number; activeMembers: number };
        members?: Array<Record<string, unknown>>;
      };
    };

    // Defense-in-depth strict allowlist projection
    const members: AllowlistedMember[] = (payload.data?.members || []).map((m) => ({
      userId: String(m.userId || ''),
      name: String(m.name || ''),
      age: typeof m.age === 'number' ? m.age : null,
      accountStatus: m.accountStatus === 'inactive' ? 'inactive' : 'active',
      joinedDate: String(m.joinedDate || ''),
    }));

    await AdminAuditLog.create({
      adminId: req.admin!._id,
      username: req.admin!.username,
      action: 'VIEW_MEMBER_DIRECTORY',
      result: 'success',
      ipAddress: req.ip,
      detail: search ? `search="${search}" (${members.length} rows)` : `${members.length} rows`,
    });

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      success: true,
      data: {
        stats: payload.data?.stats || { totalMembers: members.length, activeMembers: members.length },
        members,
      },
    });
  } catch (err) {
    await AdminAuditLog.create({
      adminId: req.admin!._id,
      username: req.admin!.username,
      action: 'VIEW_MEMBER_DIRECTORY',
      result: 'error',
      ipAddress: req.ip,
      detail: (err as Error).message,
    });
    res.status(502).json({
      success: false,
      error: { code: 'MEMBER_SERVICE_UNREACHABLE', message: 'Could not reach member directory service.' },
    });
  }
}

export async function deleteRestrictedMember(req: AdminRequest, res: Response): Promise<void> {
  try {
    const upstream = await fetch(
      `${env.memberServiceUrl}/api/internal/members/${encodeURIComponent(req.params.id)}`,
      {
        method: 'DELETE',
        headers: { 'x-internal-service-key': env.internalServiceSecret },
      },
    );
    const payload = (await upstream.json()) as {
      success?: boolean;
      data?: { userId?: string; name?: string };
    };

    await AdminAuditLog.create({
      adminId: req.admin!._id,
      username: req.admin!.username,
      action: 'REMOVE_MEMBER',
      result: upstream.ok ? 'success' : 'error',
      ipAddress: req.ip,
      detail: payload.data?.name ? `${payload.data.name} (${req.params.id})` : req.params.id,
    });

    res.status(upstream.status).json(payload);
  } catch {
    res.status(502).json({
      success: false,
      error: { code: 'SERVICE_UNAVAILABLE', message: 'Unable to remove member.' },
    });
  }
}

export async function listAdminAuditLogs(req: AdminRequest, res: Response): Promise<void> {
  const logs = await AdminAuditLog.find().sort({ timestamp: -1 }).limit(50).lean();
  res.json({
    success: true,
    data: logs,
  });
}

export async function listMemberEvents(req: AdminRequest, res: Response): Promise<void> {
  const since = typeof req.query.since === 'string' ? req.query.since : '';
  const url = `${env.memberServiceUrl}/api/internal/member-events${since ? `?since=${encodeURIComponent(since)}` : ''}`;
  try {
    const upstream = await fetch(url, {
      headers: { 'x-internal-service-key': env.internalServiceSecret },
    });
    if (!upstream.ok) {
      res.json({ success: true, data: { latestSeq: 0, events: [] } });
      return;
    }
    const payload = (await upstream.json()) as {
      data?: { latestSeq: number; events: unknown[] };
    };
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      success: true,
      data: payload.data || { latestSeq: 0, events: [] },
    });
  } catch {
    res.json({ success: true, data: { latestSeq: 0, events: [] } });
  }
}

export async function listAdminRequiredDocuments(_req: AdminRequest, res: Response): Promise<void> {
  try {
    const upstream = await fetch(`${env.memberServiceUrl}/api/internal/required-documents`, {
      headers: { 'x-internal-service-key': env.internalServiceSecret },
    });
    const payload = await upstream.json();
    res.status(upstream.status).json(payload);
  } catch {
    res.status(502).json({
      success: false,
      error: { code: 'SERVICE_UNAVAILABLE', message: 'Unable to load required documents.' },
    });
  }
}

export async function previewAdminRequiredDocuments(req: AdminRequest, res: Response): Promise<void> {
  try {
    const upstream = await fetch(
      `${env.memberServiceUrl}/api/internal/required-documents/${encodeURIComponent(req.params.id)}/preview`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-internal-service-key': env.internalServiceSecret,
        },
        body: JSON.stringify(req.body),
      },
    );
    const payload = await upstream.json();
    res.status(upstream.status).json(payload);
  } catch {
    res.status(502).json({
      success: false,
      error: { code: 'SERVICE_UNAVAILABLE', message: 'Unable to preview changes.' },
    });
  }
}

export async function updateAdminRequiredDocuments(req: AdminRequest, res: Response): Promise<void> {
  try {
    const upstream = await fetch(
      `${env.memberServiceUrl}/api/internal/required-documents/${encodeURIComponent(req.params.id)}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-internal-service-key': env.internalServiceSecret,
        },
        body: JSON.stringify({
          ...req.body,
          adminId: req.admin!._id.toString(),
          adminUsername: req.admin!.username,
        }),
      },
    );
    const payload = (await upstream.json()) as {
      success?: boolean;
      data?: { document?: { name?: string }; notifiedUsersCount?: number };
    };

    await AdminAuditLog.create({
      adminId: req.admin!._id,
      username: req.admin!.username,
      action: 'UPDATE_REQUIRED_DOCUMENTS',
      result: upstream.ok ? 'success' : 'error',
      ipAddress: req.ip,
      detail: payload.data?.document?.name
        ? `${payload.data.document.name} (notified ${payload.data.notifiedUsersCount || 0} users)`
        : req.params.id,
    });

    res.status(upstream.status).json(payload);
  } catch {
    res.status(502).json({
      success: false,
      error: { code: 'SERVICE_UNAVAILABLE', message: 'Unable to publish required documents.' },
    });
  }
}

export async function getAdminRequiredDocumentHistory(
  req: AdminRequest,
  res: Response,
): Promise<void> {
  try {
    const upstream = await fetch(
      `${env.memberServiceUrl}/api/internal/required-documents/${encodeURIComponent(req.params.id)}/history`,
      {
        headers: { 'x-internal-service-key': env.internalServiceSecret },
      },
    );
    const payload = await upstream.json();
    res.status(upstream.status).json(payload);
  } catch {
    res.status(502).json({
      success: false,
      error: { code: 'SERVICE_UNAVAILABLE', message: 'Unable to load change history.' },
    });
  }
}

export async function denyForbiddenUserResource(req: AdminRequest, res: Response): Promise<void> {
  await AdminAuditLog.create({
    adminId: req.admin?._id,
    username: req.admin?.username || 'unauthenticated',
    action: 'FORBIDDEN_USER_RESOURCE_ATTEMPT',
    result: 'denied',
    ipAddress: req.ip,
    detail: `${req.method} ${req.originalUrl}`,
  });

  res.status(403).json({
    success: false,
    error: {
      code: 'ADMIN_ACCESS_PROHIBITED',
      message:
        'Administrators are strictly prohibited from accessing user documents, My Drive files, checklists, or private credentials.',
    },
  });
}
