import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../services/tokenService.js';
import { User, IUser, UserRole } from '../models/User.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { AppError } from '../utils/errors.js';

export interface AuthRequest extends Request {
  user?: IUser;
  userId?: string;
  sessionId?: string;
}

export async function authenticate(
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError('Authentication token missing', 401, 'UNAUTHORIZED');
    }

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub);
    if (!user) {
      throw new AppError('User account not found', 401, 'UNAUTHORIZED');
    }
    if (user.accountStatus === 'inactive') {
      throw new AppError('Account is inactive', 403, 'ACCOUNT_INACTIVE');
    }

    if (payload.sid) {
      const session = await RefreshToken.findOne({
        sessionId: payload.sid,
        userId: user._id,
      })
        .select('revokedAt expiresAt')
        .lean();

      if (!session || session.revokedAt || session.expiresAt < new Date()) {
        throw new AppError(
          'Session has been revoked or expired. Please sign in again.',
          401,
          'SESSION_REVOKED',
        );
      }

      // Update lastActiveAt in background without slowing down requests
      RefreshToken.updateOne(
        { sessionId: payload.sid, userId: user._id },
        { $set: { lastActiveAt: new Date() } },
      ).catch(() => {});
    }

    req.user = user;
    req.userId = user._id.toString();
    req.sessionId = payload.sid;
    next();
  } catch (err) {
    if (err instanceof AppError) {
      next(err);
      return;
    }
    next(new AppError('Invalid or expired access token', 401, 'TOKEN_EXPIRED'));
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new AppError('You do not have permission to perform this action', 403, 'FORBIDDEN'));
      return;
    }
    next();
  };
}
