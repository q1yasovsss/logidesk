import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, KeyRound, Loader2, LogIn, Phone } from 'lucide-react';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { useAuth } from '../../context/AuthContext';
import { extractApiError, IS_MOCK_API_ENABLED } from '../../lib/axios';
import { formatAzPhoneInput, isValidAzPhone, normalizeAzPhone } from '../../utils/formatters';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [phone, setPhone] = useState('+994 ');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true); // Default active per §2.2
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!isValidAzPhone(phone)) {
      setErrorMsg('Zəhmət olmasa 9 rəqəmli mobil nömrənizi tam daxil edin (məs: +994 50 123 45 67).');
      return;
    }

    if (!password) {
      setErrorMsg('Şifrənizi daxil edin.');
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

  function fillDemoAccount(demoPhone: string, demoPass: string) {
    setPhone(formatAzPhoneInput(demoPhone));
    setPassword(demoPass);
    setErrorMsg(null);
  }

  return (
    <AuthLayout
      title="Sistemə giriş"
      subtitle="Telefon nömrəniz və şifrənizlə şəxsi makler kabinetinizə daxil olun."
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
          <label htmlFor="login-phone" className="mb-1.5 block text-sm font-medium text-ink">
            Telefon nömrəsi
          </label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="login-phone"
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
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="login-password" className="block text-sm font-medium text-ink">
              Şifrə
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-brand-teal hover:text-brand-teal-hover"
            >
              Şifrəni unutdum?
            </Link>
          </div>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Şifrənizi yazın"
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

        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-border/80 bg-slate-50/70 px-3.5 py-2">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-brand-navy focus:ring-brand-navy"
          />
          <div className="text-xs">
            <span className="font-semibold text-ink">Məni yadda saxla (30 gün)</span>
            <p className="text-ink-muted">Telefonda hər gün yenidən şifrə yazmağa ehtiyac qalmır</p>
          </div>
        </label>

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Yoxlanılır...</span>
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" />
              <span>Daxil ol</span>
            </>
          )}
        </button>
      </form>

      <div className="mt-6 border-t border-border pt-5 text-center text-sm text-ink-secondary">
        Hesabınız yoxdur?{' '}
        <Link to="/register" className="font-semibold text-brand-navy hover:underline">
          Pilot qeydiyyat müraciəti edin
        </Link>
      </div>

      {IS_MOCK_API_ENABLED && (
        <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3.5">
          <p className="mb-2 text-xs font-semibold text-ink-secondary">
            Sürətli Test Hesabları (1 kliklə doldur):
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => fillDemoAccount('+994501112233', 'Admin2026!')}
              className="min-h-[44px] rounded-lg border border-border bg-white px-3 py-1.5 text-left text-xs transition hover:border-brand-navy"
            >
              <div className="font-semibold text-brand-navy">Admin (Məhəmməd)</div>
              <div className="text-ink-muted">+994 50 111 22 33</div>
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('+994501234567', 'Makler2026!')}
              className="min-h-[44px] rounded-lg border border-border bg-white px-3 py-1.5 text-left text-xs transition hover:border-brand-teal"
            >
              <div className="font-semibold text-brand-teal">Makler (Rəşad)</div>
              <div className="text-ink-muted">+994 50 123 45 67</div>
            </button>
          </div>
        </div>
      )}
    </AuthLayout>
  );
}
