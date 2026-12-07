import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Building2, Eye, EyeOff, KeyRound, Loader2, Phone, User, UserPlus } from 'lucide-react';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { useAuth } from '../../context/AuthContext';
import { extractApiError } from '../../lib/axios';
import { formatAzPhoneInput, isValidAzPhone } from '../../utils/formatters';

export function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('+994 ');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (fullName.trim().length < 3) {
      setErrorMsg('Ad və soyadınızı tam daxil edin.');
      return;
    }

    if (!isValidAzPhone(phone)) {
      setErrorMsg('WhatsApp aktiv olan düzgün +994 mobil nömrə daxil edin.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Şifrə ən azı 6 simvoldan ibarət olmalıdır.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await register({
        full_name: fullName.trim(),
        company_name: companyName.trim() || undefined,
        phone,
        password,
      });

      navigate('/pending-approval', {
        replace: true,
        state: {
          fullName: fullName.trim(),
          phone: formatAzPhoneInput(phone),
          message: result.message,
        },
      });
    } catch (err) {
      setErrorMsg(extractApiError(err).message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Pilot proqrama qeydiyyat"
      subtitle="Müraciətinizi göndərin. Admin təsdiqindən dərhal sonra hesabınız aktivləşdiriləcək."
    >
      {errorMsg && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-status-danger-border bg-status-danger-bg p-3.5 text-sm text-status-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="reg-name" className="mb-1.5 block text-sm font-medium text-ink">
            Ad və Soyad <span className="text-status-danger">*</span>
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Məs: Rəşad Məmmədov"
              className="input-field pl-10"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="reg-company" className="mb-1.5 block text-sm font-medium text-ink">
            Şirkət və ya fəaliyyət adı <span className="text-xs font-normal text-ink-muted">(məcburi deyil)</span>
          </label>
          <div className="relative">
            <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="reg-company"
              type="text"
              autoComplete="organization"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Məs: Rəşad Trans Logistika"
              className="input-field pl-10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="reg-phone" className="mb-1.5 block text-sm font-medium text-ink">
            WhatsApp telefon nömrəsi <span className="text-status-danger">*</span>
          </label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="reg-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(formatAzPhoneInput(e.target.value))}
              placeholder="+994 50 123 45 67"
              className="input-field pl-10 font-medium tracking-wide"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="reg-password" className="mb-1.5 block text-sm font-medium text-ink">
            Şifrə təyin edin <span className="text-status-danger">*</span>
          </label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ən azı 6 simvol"
              className="input-field pl-10 pr-11"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Şifrəni gizlət' : 'Şifrəni göstər'}
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted hover:bg-slate-100 hover:text-ink"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Müraciət göndərilir...</span>
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              <span>Qeydiyyat müraciəti göndər</span>
            </>
          )}
        </button>
      </form>

      <div className="mt-6 border-t border-border pt-5 text-center text-sm text-ink-secondary">
        Artıq təsdiqlənmiş hesabınız var?{' '}
        <Link to="/login" className="font-semibold text-brand-navy hover:underline">
          Sistemə daxil olun
        </Link>
      </div>
    </AuthLayout>
  );
}
