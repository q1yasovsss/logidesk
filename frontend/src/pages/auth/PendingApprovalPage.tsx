import { Link, useLocation } from 'react-router-dom';
import { AuthLayout } from '../../components/auth/AuthLayout';

interface PendingLocationState {
  fullName?: string;
  phone?: string;
  message?: string;
}

export function PendingApprovalPage() {
  const location = useLocation();
  const state = (location.state as PendingLocationState | null) ?? {};

  return (
    <AuthLayout
      title="Hesab təsdiq gözləyir"
      subtitle="Qeydiyyat müraciətiniz qeydə alınıb."
    >
      <div className="rounded-md border border-status-warning-border bg-status-warning-bg p-4 text-xs leading-relaxed text-ink">
        <p className="font-semibold text-status-warning">Status: Yoxlanılır</p>
        <p className="mt-1.5 text-ink-secondary">
          {state.message ||
            'Müraciətiniz qəbul edildi. Hesabınız sistem rəhbəri tərəfindən aktivləşdirildikdən sonra WhatsApp vasitəsilə məlumat veriləcək.'}
        </p>
        {state.phone && (
          <p className="mt-2 border-t border-amber-200/70 pt-2 text-ink-secondary">
            Əlaqə nömrəsi: <span className="font-semibold text-ink tabular">{state.phone}</span>
          </p>
        )}
      </div>

      <div className="mt-5">
        <Link to="/login" className="btn-secondary w-full">
          Giriş səhifəsinə qayıt
        </Link>
      </div>
    </AuthLayout>
  );
}
