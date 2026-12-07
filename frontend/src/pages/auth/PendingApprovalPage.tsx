import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, MessageCircle } from 'lucide-react';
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
      title="Hesabınız təsdiq gözləyir"
      subtitle="Müraciətiniz qeydə alınıb və hazırda pilot nəzarəti mərhələsindədir."
    >
      <div className="rounded-2xl border border-status-warning-border bg-status-warning-bg p-5">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-status-warning">
            <Clock className="h-5 w-5" />
          </div>
          <div className="space-y-1.5 text-sm">
            <p className="font-semibold text-ink">
              {state.fullName ? `Hörmətli ${state.fullName}, müraciətiniz qəbul edildi.` : 'Müraciətiniz qəbul edildi.'}
            </p>
            <p className="leading-relaxed text-ink-secondary">
              {state.message ||
                'Hesabınız sistem rəhbəri tərəfindən təsdiqləndikdən sonra WhatsApp vasitəsilə sizə məlumat veriləcək.'}
            </p>
            {state.phone && (
              <p className="pt-1 text-xs font-medium text-ink-muted">
                Qeyd olunan nömrə: <span className="font-semibold text-ink">{state.phone}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-3 rounded-xl border border-border bg-slate-50/70 p-4 text-xs text-ink-secondary">
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-status-success" />
          <span>1. Məlumatlarınız təhlükəsiz şəkildə bazaya əlavə olundu</span>
        </div>
        <div className="flex items-center gap-2.5">
          <Clock className="h-4 w-4 shrink-0 text-status-warning" />
          <span>2. Admin pilot limitini yoxlayıb hesabınızı aktivləşdirir</span>
        </div>
        <div className="flex items-center gap-2.5">
          <MessageCircle className="h-4 w-4 shrink-0 text-brand-teal" />
          <span>3. Təsdiq mesajı gələn kimi eyni nömrə və şifrə ilə daxil ola bilərsiniz</span>
        </div>
      </div>

      <div className="mt-6">
        <Link to="/login" className="btn-secondary w-full">
          <ArrowLeft className="h-4 w-4" />
          <span>Giriş ekranına qayıt</span>
        </Link>
      </div>
    </AuthLayout>
  );
}
