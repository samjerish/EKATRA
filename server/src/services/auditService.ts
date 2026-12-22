import { AuditLog } from '../models/AuditLog.js';

export async function logAudit(params: {
  userId?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    await AuditLog.create({
      userId: params.userId,
      action: params.action,
      resourceType: params.resourceType,
      resourceId: params.resourceId,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent?.slice(0, 200),
      metadata: params.metadata,
    });
  } catch (err) {
    // Audit logging should never crash request flow, but must log failure
    console.error('[AUDIT_ERROR]', err);
  }
}
