import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';

import { LandingPage } from './pages/public/LandingPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { ForgotPasswordPage } from './pages/public/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/public/ResetPasswordPage';

import { DashboardPage } from './pages/app/DashboardPage';
import { DocumentsPage } from './pages/app/DocumentsPage';
import { DocumentDetailPage } from './pages/app/DocumentDetailPage';
import { GuidesIndexPage } from './pages/app/GuidesIndexPage';
import { ApplicationGuidePage } from './pages/app/ApplicationGuidePage';
import { WhatsNeededPage } from './pages/app/WhatsNeededPage';
import { ChecklistPage } from './pages/app/ChecklistPage';
import { MyDrivePage } from './pages/app/MyDrivePage';
import { VaultDetailPage } from './pages/app/VaultDetailPage';
import { NotificationsPage } from './pages/app/NotificationsPage';
import { ProfileSettingsPage } from './pages/app/ProfileSettingsPage';

import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminDocumentsPage } from './pages/admin/AdminDocumentsPage';
import { AdminGuidesPage } from './pages/admin/AdminGuidesPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Publicly explorable Directory & Application Guides */}
              <Route path="/documents" element={<DocumentsPage />} />
              <Route path="/documents/:id" element={<DocumentDetailPage />} />
              <Route path="/guides" element={<GuidesIndexPage />} />
              <Route path="/guides/:documentId" element={<ApplicationGuidePage />} />

              {/* Protected Citizen Workspace */}
              <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
              <Route path="/whats-needed" element={<ProtectedRoute><WhatsNeededPage /></ProtectedRoute>} />
              <Route path="/whats-needed/:slug" element={<ProtectedRoute><WhatsNeededPage /></ProtectedRoute>} />
              <Route path="/checklist" element={<ProtectedRoute><ChecklistPage /></ProtectedRoute>} />
              <Route path="/drive" element={<ProtectedRoute><MyDrivePage /></ProtectedRoute>} />
              <Route path="/vault" element={<Navigate to="/drive" replace />} />
              <Route path="/vault/:id" element={<ProtectedRoute><VaultDetailPage /></ProtectedRoute>} />
              <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
              <Route path="/recommendations" element={<Navigate to="/dashboard" replace />} />
              <Route path="/profile" element={<ProtectedRoute><ProfileSettingsPage /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><ProfileSettingsPage /></ProtectedRoute>} />

              {/* Protected Admin Routes */}
              <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminOverviewPage /></ProtectedRoute>} />
              <Route path="/admin/documents" element={<ProtectedRoute requireAdmin><AdminDocumentsPage /></ProtectedRoute>} />
              <Route path="/admin/guides" element={<ProtectedRoute requireAdmin><AdminGuidesPage /></ProtectedRoute>} />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}

export default App;
