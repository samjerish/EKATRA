import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AdminUser, IAdminUser, AdminAccountRole } from '../models/AdminUser.js';

export interface AdminTokenPayload {
  sub: string;
  username: string;
  role: AdminAccountRole;
  type: 'admin_access';
}

export interface AdminRequest extends Request {
  admin?: IAdminUser;
  adminId?: string;
}

export function signAdminToken(admin: {
  _id: string;
  username: string;
  role: AdminAccountRole;
}): string {
  const payload: AdminTokenPayload = {
    sub: admin._id,
    username: admin.username,
    role: admin.role,
    type: 'admin_access',
  };
  return jwt.sign(payload, env.adminJwtSecret, {
    expiresIn: env.adminJwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

export async function authenticateAdmin(
  req: AdminRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: { code: 'ADMIN_UNAUTHORIZED', message: 'Administrator authentication required.' },
      });
      return;
    }

    const token = authHeader.slice(7).trim();
    const decoded = jwt.verify(token, env.adminJwtSecret) as AdminTokenPayload;
    if (decoded.type !== 'admin_access') {
      res.status(401).json({
        success: false,
        error: { code: 'INVALID_ADMIN_TOKEN', message: 'Invalid administrator token.' },
      });
      return;
    }

    const admin = await AdminUser.findById(decoded.sub);
    if (!admin) {
      res.status(401).json({
        success: false,
        error: { code: 'ADMIN_NOT_FOUND', message: 'Administrator account not found.' },
      });
      return;
    }

    req.admin = admin;
    req.adminId = admin._id.toString();
    next();
  } catch {
    res.status(401).json({
      success: false,
      error: { code: 'ADMIN_TOKEN_EXPIRED', message: 'Invalid or expired administrator token.' },
    });
  }
}

export function requireAdminRole(...roles: AdminAccountRole[]) {
  return (req: AdminRequest, res: Response, next: NextFunction): void => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Insufficient administrator role.' },
      });
      return;
    }
    next();
  };
}
