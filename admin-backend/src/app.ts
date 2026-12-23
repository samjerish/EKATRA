import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { authenticateAdmin, requireAdminRole } from './middleware/adminAuth.js';
import {
  adminLogin,
  getAdminMe,
  setupAdminMfa,
  verifyAdminMfa,
} from './controllers/adminAuthController.js';
import {
  deleteRestrictedMember,
  denyForbiddenUserResource,
  getAdminRequiredDocumentHistory,
  listAdminAuditLogs,
  listAdminRequiredDocuments,
  listMemberEvents,
  listRestrictedMembers,
  previewAdminRequiredDocuments,
  updateAdminRequiredDocuments,
} from './controllers/membersController.js';

export function createAdminApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(helmet());

  const allowedOrigins = env.adminClientUrl
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        const isLocalDev =
          !env.isProd && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
        if (allowedOrigins.includes(origin) || isLocalDev) {
          callback(null, true);
        } else {
          callback(new Error(`Origin not allowed by Admin CORS: ${origin}`));
        }
      },
      credentials: true,
    }),
  );

  if (env.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }

  app.use(express.json({ limit: '256kb' }));
  app.use(cookieParser());

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.get('/', (_req, res) => {
    res.json({
      success: true,
      service: 'ekatra-admin-api',
      health: '/api/health',
      adminPortalUrl: env.adminClientUrl,
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      status: 'ok',
      service: 'ekatra-admin-api',
      timestamp: new Date().toISOString(),
    });
  });

  // No public registration route exists for administrators
  app.post('/api/admin-auth/register', (_req, res) => {
    res.status(403).json({
      success: false,
      error: {
        code: 'REGISTRATION_DISABLED',
        message: 'Public administrator registration is disabled.',
      },
    });
  });

  app.post('/api/admin-auth/login', authLimiter, adminLogin);
  app.post('/api/admin-auth/verify-mfa', authLimiter, verifyAdminMfa);
  app.get('/api/admin-auth/me', authenticateAdmin, getAdminMe);
  app.post(
    '/api/admin-auth/mfa/enable',
    authenticateAdmin,
    requireAdminRole('super_admin', 'member_auditor'),
    setupAdminMfa,
  );

  // Strictly read-only allowlisted member directory
  app.get(
    '/api/members',
    authenticateAdmin,
    requireAdminRole('super_admin', 'member_auditor'),
    listRestrictedMembers,
  );
  app.delete(
    '/api/members/:id',
    authenticateAdmin,
    requireAdminRole('super_admin'),
    deleteRestrictedMember,
  );
  app.get(
    '/api/member-events',
    authenticateAdmin,
    requireAdminRole('super_admin', 'member_auditor'),
    listMemberEvents,
  );
  app.get(
    '/api/audit-logs',
    authenticateAdmin,
    requireAdminRole('super_admin', 'member_auditor'),
    listAdminAuditLogs,
  );

  // Required Documents Management (scoped strictly to supporting-document lists)
  app.get(
    '/api/required-documents',
    authenticateAdmin,
    requireAdminRole('super_admin', 'member_auditor'),
    listAdminRequiredDocuments,
  );
  app.post(
    '/api/required-documents/:id/preview',
    authenticateAdmin,
    requireAdminRole('super_admin'),
    previewAdminRequiredDocuments,
  );
  app.put(
    '/api/required-documents/:id',
    authenticateAdmin,
    requireAdminRole('super_admin'),
    updateAdminRequiredDocuments,
  );
  app.get(
    '/api/required-documents/:id/history',
    authenticateAdmin,
    requireAdminRole('super_admin', 'member_auditor'),
    getAdminRequiredDocumentHistory,
  );

  // Explicitly deny and audit any attempt to access user documents, Drive, or personal data
  app.all(
    ['/api/vault*', '/api/drive*', '/api/checklist*', '/api/users*', '/api/documents*'],
    denyForbiddenUserResource,
  );

  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      error: { code: 'NOT_FOUND', message: 'Administrator endpoint not found.' },
    });
  });

  return app;
}
