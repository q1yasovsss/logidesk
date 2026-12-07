import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import {
  AdminRoute,
  GuestOnlyRoute,
  ProtectedRoute,
} from './components/auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { PendingApprovalPage } from './pages/auth/PendingApprovalPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { CrmPage } from './pages/crm/CrmPage';
import { AdminBrokersPage } from './pages/admin/AdminBrokersPage';
import { ModuleRoadmapPage } from './pages/placeholders/ModuleRoadmapPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public / Guest Auth Routes */}
            <Route element={<GuestOnlyRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            </Route>
            <Route path="/pending-approval" element={<PendingApprovalPage />} />

            {/* Protected Broker & Admin Workspace */}
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/trips" element={<ModuleRoadmapPage moduleKey="TRIPS" />} />
                <Route path="/zayavka" element={<ModuleRoadmapPage moduleKey="ZAYAVKA" />} />
                <Route path="/finance" element={<ModuleRoadmapPage moduleKey="FINANCE" />} />
                <Route path="/crm" element={<CrmPage />} />

                {/* Admin-Only Pilot Control */}
                <Route element={<AdminRoute />}>
                  <Route path="/admin/brokers" element={<AdminBrokersPage />} />
                </Route>
              </Route>
            </Route>

            {/* Fallback Redirect */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
