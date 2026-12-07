import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { useAuth } from '../../context/AuthContext';
import { extractApiError } from '../../lib/axios';
import { formatAzPhoneInput, isValidAzPhone, normalizeAzPhone } from '../../utils/formatters';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [phone, setPhone] = useState('+994 ');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!isValidAzPhone(phone)) {
      setErrorMsg('Mobil nömrəni tam daxil edin (+994 XX XXX XX XX).');
      return;
    }

    if (!password) {
      setErrorMsg('Şifrəni daxil edin.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login({
        phone: normalizeAzPhone(phone),
        password,
        remember_me: rememberMe,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const apiErr = extractApiError(err);
      if (apiErr.code === 'ACCOUNT_PENDING_APPROVAL') {
        navigate('/pending-approval', {
          state: { phone: formatAzPhoneInput(phone) },
        });
        return;
      }
      setErrorMsg(apiErr.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Sistemə giriş"
      subtitle="Hesabınıza bağlı telefon nömrəsi və şifrəni daxil edin."
    >
      {errorMsg && (
        <div
          role="alert"
          className="mb-4 rounded-md border border-status-danger-border bg-status-danger-bg px-3 py-2.5 text-xs font-medium text-status-danger"
        >
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="login-phone" className="label-field">
            Telefon nömrəsi
          </label>
          <input
            id="login-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(formatAzPhoneInput(e.target.value))}
            placeholder="+994 50 123 45 67"
            className="input-field font-medium tabular"
            required
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="login-password" className="text-xs font-medium text-ink-secondary">
              Şifrə
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-brand-teal hover:underline"
            >
              Şifrəni unutmusunuz?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-field pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Şifrəni gizlət' : 'Şifrəni göstər'}
              className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-ink-muted hover:bg-slate-100 hover:text-ink"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <label className="flex min-h-[36px] cursor-pointer items-center gap-2.5 pt-0.5">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-brand-navy focus:ring-brand-navy"
          />
          <span className="text-xs text-ink-secondary">Məni bu cihazda yadda saxla (30 gün)</span>
        </label>

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{isSubmitting ? 'Yoxlanılır...' : 'Daxil ol'}</span>
        </button>
      </form>

      <div className="mt-5 border-t border-border pt-4 text-xs text-ink-secondary">
        Hesabınız yoxdur?{' '}
        <Link to="/register" className="font-semibold text-brand-navy hover:underline">
          Qeydiyyat müraciəti göndərin
        </Link>
      </div>
    </AuthLayout>
  );
}
