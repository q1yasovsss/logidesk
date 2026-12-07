import { Navigate, Outlet } from 'react-router-dom';
import { Loader2, Truck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function ProtectedRoute() {
  const { isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-navy text-white shadow-sm">
          <Truck className="h-6 w-6" />
        </div>
        <div className="inline-flex items-center gap-2 text-sm font-medium text-ink-secondary">
          <Loader2 className="h-4 w-4 animate-spin text-brand-teal" />
          <span>Sessiya yoxlanılır...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export function AdminRoute() {
  const { isAdmin, isInitializing } = useAuth();

  if (isInitializing) return null;
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export function GuestOnlyRoute() {
  const { isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) return null;
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
