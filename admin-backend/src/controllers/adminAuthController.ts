import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env.js';
import { AdminUser } from '../models/AdminUser.js';
import { AdminAuditLog } from '../models/AdminAuditLog.js';
import { AdminRequest, signAdminToken } from '../middleware/adminAuth.js';
import { generateTotpSecret, verifyTotpCode } from '../services/mfaService.js';

const loginSchema = z.object({
  username: z.string().trim().min(2),
  password: z.string().min(1),
});

const mfaVerifySchema = z.object({
  mfaToken: z.string().min(10),
  code: z.string().trim().length(6),
});

export async function adminLogin(req: Request, res: Response): Promise<void> {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Username and password are required.' },
    });
    return;
  }

  const username = parsed.data.username.toLowerCase();
  const admin = await AdminUser.findOne({ username }).select('+passwordHash +mfaSecret');
  if (!admin) {
    await AdminAuditLog.create({
      username,
      action: 'ADMIN_LOGIN',
      result: 'denied',
      ipAddress: req.ip,
      detail: 'Unknown administrator username',
    });
    res.status(401).json({
      success: false,
      error: { code: 'INVALID_CREDENTIALS', message: 'Invalid administrator credentials.' },
    });
    return;
  }

  const valid = await bcrypt.compare(parsed.data.password, admin.passwordHash);
  if (!valid) {
    await AdminAuditLog.create({
      adminId: admin._id,
      username: admin.username,
      action: 'ADMIN_LOGIN',
      result: 'denied',
      ipAddress: req.ip,
      detail: 'Invalid password',
    });
    res.status(401).json({
      success: false,
      error: { code: 'INVALID_CREDENTIALS', message: 'Invalid administrator credentials.' },
    });
    return;
  }

  if (admin.mfaEnabled && admin.mfaSecret) {
    const mfaToken = jwt.sign(
      { sub: admin._id.toString(), type: 'admin_mfa_challenge' },
      env.adminJwtSecret,
      { expiresIn: '5m' },
    );
    res.json({
      success: true,
      data: { mfaRequired: true, mfaToken },
    });
    return;
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const accessToken = signAdminToken({
    _id: admin._id.toString(),
    username: admin.username,
    role: admin.role,
  });

  await AdminAuditLog.create({
    adminId: admin._id,
    username: admin.username,
    action: 'ADMIN_LOGIN',
    result: 'success',
    ipAddress: req.ip,
  });

  res.json({
    success: true,
    data: {
      mfaRequired: false,
      accessToken,
      admin: {
        id: admin._id.toString(),
        username: admin.username,
        role: admin.role,
        mfaEnabled: admin.mfaEnabled,
      },
    },
  });
}

export async function verifyAdminMfa(req: Request, res: Response): Promise<void> {
  const parsed = mfaVerifySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'MFA token and 6-digit code are required.' },
    });
    return;
  }

  try {
    const decoded = jwt.verify(parsed.data.mfaToken, env.adminJwtSecret) as {
      sub: string;
      type: string;
    };
    if (decoded.type !== 'admin_mfa_challenge') {
      res.status(401).json({
        success: false,
        error: { code: 'INVALID_MFA_TOKEN', message: 'Invalid MFA challenge token.' },
      });
      return;
    }

    const admin = await AdminUser.findById(decoded.sub).select('+mfaSecret');
    if (!admin || !admin.mfaSecret || !verifyTotpCode(admin.mfaSecret, parsed.data.code)) {
      await AdminAuditLog.create({
        adminId: admin?._id,
        username: admin?.username || 'unknown',
        action: 'ADMIN_MFA_VERIFY',
        result: 'denied',
        ipAddress: req.ip,
      });
      res.status(401).json({
        success: false,
        error: { code: 'INVALID_MFA_CODE', message: 'Invalid 6-digit verification code.' },
      });
      return;
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const accessToken = signAdminToken({
      _id: admin._id.toString(),
      username: admin.username,
      role: admin.role,
    });

    await AdminAuditLog.create({
      adminId: admin._id,
      username: admin.username,
      action: 'ADMIN_MFA_LOGIN',
      result: 'success',
      ipAddress: req.ip,
    });

    res.json({
      success: true,
      data: {
        accessToken,
        admin: {
          id: admin._id.toString(),
          username: admin.username,
          role: admin.role,
          mfaEnabled: admin.mfaEnabled,
        },
      },
    });
  } catch {
    res.status(401).json({
      success: false,
      error: { code: 'MFA_EXPIRED', message: 'MFA challenge expired. Sign in again.' },
    });
  }
}

export async function getAdminMe(req: AdminRequest, res: Response): Promise<void> {
  const admin = req.admin!;
  res.json({
    success: true,
    data: {
      id: admin._id.toString(),
      username: admin.username,
      role: admin.role,
      mfaEnabled: admin.mfaEnabled,
      lastLoginAt: admin.lastLoginAt,
      createdAt: admin.createdAt,
    },
  });
}

export async function setupAdminMfa(req: AdminRequest, res: Response): Promise<void> {
  const admin = await AdminUser.findById(req.adminId);
  if (!admin) {
    res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Admin not found' } });
    return;
  }
  const secret = generateTotpSecret();
  admin.mfaSecret = secret;
  admin.mfaEnabled = true;
  await admin.save();

  await AdminAuditLog.create({
    adminId: admin._id,
    username: admin.username,
    action: 'ADMIN_MFA_ENABLED',
    result: 'success',
    ipAddress: req.ip,
  });

  res.json({
    success: true,
    data: {
      mfaEnabled: true,
      secret,
      otpauthUrl: `otpauth://totp/EKATRA-Admin:${encodeURIComponent(admin.username)}?secret=${secret}&issuer=EKATRA-Admin`,
    },
  });
}
