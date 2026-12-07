import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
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
import { TripsPage } from './pages/trips/TripsPage';
import { ZayavkaPage } from './pages/zayavka/ZayavkaPage';
import { FinancePage } from './pages/finance/FinancePage';
import { CrmPage } from './pages/crm/CrmPage';
import { AdminBrokersPage } from './pages/admin/AdminBrokersPage';
import { DriverLocationPage } from './pages/public/DriverLocationPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 20_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Driver GPS & Fallback Status Page (No Login Required) */}
              <Route path="/loc/:token" element={<DriverLocationPage />} />

              {/* Guest Auth Routes */}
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
                  <Route path="/trips" element={<TripsPage />} />
                  <Route path="/zayavka" element={<ZayavkaPage />} />
                  <Route path="/finance" element={<FinancePage />} />
                  <Route path="/crm" element={<CrmPage />} />

                  {/* Admin Pilot Control */}
                  <Route element={<AdminRoute />}>
                    <Route path="/admin/brokers" element={<AdminBrokersPage />} />
                  </Route>
                </Route>
              </Route>

              {/* Default Redirect */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
