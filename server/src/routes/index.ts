import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  register,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js';
import {
  getMe,
  updateMe,
  deleteMe,
  getDashboardSummary,
  uploadAvatar,
  deleteAvatar,
  streamAvatar,
  listSessions,
  revokeSession,
  revokeOtherSessions,
  exportMyData,
} from '../controllers/usersController.js';
import {
  internalListMembers,
  internalListMemberEvents,
  internalDeleteMember,
} from '../controllers/internalMembersController.js';
import {
  internalGetRequiredDocumentHistory,
  internalListRequiredDocuments,
  internalPreviewRequiredDocuments,
  internalUpdateRequiredDocuments,
} from '../controllers/internalRequirementsController.js';
import {
  listCategories,
  listDocuments,
  getDocumentById,
} from '../controllers/documentsController.js';
import { listGuides, getGuideByDocumentId } from '../controllers/guidesController.js';
import {
  listChecklist,
  addChecklistItem,
  updateChecklistItem,
  deleteChecklistItem,
} from '../controllers/checklistController.js';
import {
  listVaultDocuments,
  uploadVaultDocument,
  uploadMultipleVaultDocuments,
  updateVaultDocument,
  getVaultDocumentById,
  getVaultDownloadUrl,
  streamPrivateVaultFile,
  deleteVaultDocument,
} from '../controllers/vaultController.js';
import {
  listDriveFolders,
  createDriveFolder,
  renameDriveFolder,
  deleteDriveFolder,
} from '../controllers/driveFoldersController.js';
import {
  getRequirementsCheck,
  saveRequirementMatch,
} from '../controllers/requirementsController.js';
import {
  getRecommendations,
  dismissRecommendation,
} from '../controllers/recommendationsController.js';
import {
  listNotifications,
  createReminder,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from '../controllers/notificationsController.js';
import {
  getAdminOverview,
  adminListDocuments,
  adminCreateDocument,
  adminUpdateDocument,
  adminListGuides,
  adminCreateGuide,
  adminUpdateGuide,
} from '../controllers/adminController.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { uploadMiddleware } from '../middleware/upload.js';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many auth requests. Please try again later.' },
  },
});

const router = Router();

// Health check
router.get('/health', (_req, res) => {
  res.json({ success: true, status: 'ok', service: 'ekatra-api', timestamp: new Date().toISOString() });
});

// Authentication
router.post('/auth/register', authLimiter, register);
router.post('/auth/login', authLimiter, login);
router.post('/auth/logout', logout);
router.post('/auth/refresh', refresh);
router.post('/auth/forgot-password', authLimiter, forgotPassword);
router.post('/auth/reset-password', authLimiter, resetPassword);

// Users
router.get('/users/me', authenticate, getMe);
router.put('/users/me', authenticate, updateMe);
router.post('/users/me/avatar', authenticate, uploadMiddleware.single('avatar'), uploadAvatar);
router.delete('/users/me/avatar', authenticate, deleteAvatar);
router.get('/users/:id/avatar', streamAvatar);
router.get('/users/sessions', authenticate, listSessions);
router.delete('/users/sessions/:sessionId', authenticate, revokeSession);
router.post('/users/sessions/revoke-others', authenticate, revokeOtherSessions);
router.get('/users/me/export', authenticate, exportMyData);
router.delete('/users/me', authenticate, deleteMe);
router.get('/users/dashboard', authenticate, getDashboardSummary);

// Restricted internal member projection for the separate Admin service
router.get('/internal/members', internalListMembers);
router.delete('/internal/members/:id', internalDeleteMember);
router.get('/internal/member-events', internalListMemberEvents);
router.get('/internal/required-documents', internalListRequiredDocuments);
router.post('/internal/required-documents/:id/preview', internalPreviewRequiredDocuments);
router.put('/internal/required-documents/:id', internalUpdateRequiredDocuments);
router.get('/internal/required-documents/:id/history', internalGetRequiredDocumentHistory);

// Public Government Document Directory & What's Needed matcher
router.get('/documents/categories', listCategories);
router.get('/documents', listDocuments);
router.get('/documents/:id/requirements-check', authenticate, getRequirementsCheck);
router.put('/documents/:id/requirements-match', authenticate, saveRequirementMatch);
router.get('/documents/:id', getDocumentById);

// Public Application Guides
router.get('/guides', listGuides);
router.get('/guides/:documentId', getGuideByDocumentId);

// Checklist (Protected)
router.get('/checklist', authenticate, listChecklist);
router.post('/checklist', authenticate, addChecklistItem);
router.patch('/checklist/:id', authenticate, updateChecklistItem);
router.delete('/checklist/:id', authenticate, deleteChecklistItem);

// Personal Document Storage — My Drive (Protected + signed stream endpoint)
router.get('/drive/folders', authenticate, listDriveFolders);
router.post('/drive/folders', authenticate, createDriveFolder);
router.patch('/drive/folders/:id', authenticate, renameDriveFolder);
router.delete('/drive/folders/:id', authenticate, deleteDriveFolder);

router.get('/vault/:id/stream', streamPrivateVaultFile);
router.get('/vault', authenticate, listVaultDocuments);
router.post('/vault/upload', authenticate, uploadMiddleware.single('file'), uploadVaultDocument);
router.post(
  '/vault/upload-multiple',
  authenticate,
  uploadMiddleware.array('files', 10),
  uploadMultipleVaultDocuments,
);
router.patch('/vault/:id', authenticate, updateVaultDocument);
router.get('/vault/:id', authenticate, getVaultDocumentById);
router.get('/vault/:id/download', authenticate, getVaultDownloadUrl);
router.delete('/vault/:id', authenticate, deleteVaultDocument);

// Recommendations (Protected)
router.get('/recommendations', authenticate, getRecommendations);
router.patch('/recommendations/:id/dismiss', authenticate, dismissRecommendation);

// Notifications & Reminders (Protected)
router.get('/notifications', authenticate, listNotifications);
router.post('/notifications', authenticate, createReminder);
router.patch('/notifications/read-all', authenticate, markAllNotificationsRead);
router.patch('/notifications/:id/read', authenticate, markNotificationRead);
router.delete('/notifications/:id', authenticate, deleteNotification);

// Admin (Protected + RBAC)
router.use('/admin', authenticate, requireRole('admin'));
router.get('/admin/overview', getAdminOverview);
router.get('/admin/documents', adminListDocuments);
router.post('/admin/documents', adminCreateDocument);
router.put('/admin/documents/:id', adminUpdateDocument);
router.get('/admin/guides', adminListGuides);
router.post('/admin/guides', adminCreateGuide);
router.put('/admin/guides/:id', adminUpdateGuide);

export default router;
