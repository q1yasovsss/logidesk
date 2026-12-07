import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  MessageSquareCode,
  Phone,
  Send,
} from 'lucide-react';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { authService } from '../../services/auth.service';
import { extractApiError } from '../../lib/axios';
import { formatAzPhoneInput, isValidAzPhone, normalizeAzPhone } from '../../utils/formatters';

export function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2>(1);
  const [phone, setPhone] = useState('+994 ');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [demoOtpHint, setDemoOtpHint] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successDone, setSuccessDone] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  function formatCountdown(sec: number): string {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  async function handleRequestOtp(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!isValidAzPhone(phone)) {
      setErrorMsg('WhatsApp hesabınıza bağlı düzgün +994 nömrə daxil edin.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authService.forgotPassword({
        phone: normalizeAzPhone(phone),
      });
      setSecondsLeft(res.expires_in_sec || 300);
      setDemoOtpHint(res.demo_otp_hint || null);
      setStep(2);
    } catch (err) {
      setErrorMsg(extractApiError(err).message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResetPassword(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!/^\d{6}$/.test(otpCode.trim())) {
      setErrorMsg('WhatsApp-a göndərilən 6 rəqəmli təsdiq kodunu daxil edin.');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg('Yeni şifrə ən azı 6 simvoldan ibarət olmalıdır.');
      return;
    }

    setIsSubmitting(true);
    try {
      await authService.resetPassword({
        phone: normalizeAzPhone(phone),
        otp_code: otpCode.trim(),
        new_password: newPassword,
      });
      setSuccessDone(true);
      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 1800);
    } catch (err) {
      setErrorMsg(extractApiError(err).message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="WhatsApp OTP ilə şifrə bərpası"
      subtitle={
        step === 1
          ? 'Qeydiyyatda olan telefon nömrənizi yazın, WhatsApp vasitəsilə 6 rəqəmli təsdiq kodu göndərək.'
          : `${phone} nömrəsinə göndərilən 6 rəqəmli kodu və yeni şifrənizi daxil edin.`
      }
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

      {successDone ? (
        <div className="rounded-2xl border border-status-success-border bg-status-success-bg p-5 text-center">
          <CheckCircle2 className="mx-auto mb-2.5 h-9 w-9 text-status-success" />
          <h2 className="text-base font-bold text-ink">Şifrəniz uğurla yeniləndi!</h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Əvvəlki aktiv sessiyalar təhlükəsizlik üçün sıfırlandı. Giriş səhifəsinə yönləndirilirsiniz...
          </p>
        </div>
      ) : step === 1 ? (
        <form onSubmit={handleRequestOtp} className="space-y-4" noValidate>
          <div>
            <label htmlFor="otp-phone" className="mb-1.5 block text-sm font-medium text-ink">
              Telefon nömrəsi
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                id="otp-phone"
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(formatAzPhoneInput(e.target.value))}
                placeholder="+994 50 123 45 67"
                className="input-field pl-10 font-medium tracking-wide"
                required
              />
            </div>
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-accent w-full">
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>OTP göndərilir...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>WhatsApp-a təsdiq kodu göndər</span>
              </>
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="space-y-4" noValidate>
          {demoOtpHint && (
            <div className="rounded-xl border border-status-success-border bg-status-success-bg p-3 text-xs text-ink">
              <span className="font-semibold text-status-success">Demo WhatsApp OTP Kodu:</span>{' '}
              <button
                type="button"
                onClick={() => setOtpCode(demoOtpHint)}
                className="rounded bg-white px-2 py-0.5 font-mono text-sm font-bold text-brand-navy shadow-sm"
              >
                {demoOtpHint}
              </button>{' '}
              <span className="text-ink-muted">(üstünə klikləyib doldura bilərsiniz)</span>
            </div>
          )}

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="otp-code" className="block text-sm font-medium text-ink">
                6 rəqəmli WhatsApp kodu
              </label>
              <span className="text-xs font-semibold text-brand-teal">
                {secondsLeft > 0 ? `Etibarlıdır: ${formatCountdown(secondsLeft)}` : 'Müddət bitdi'}
              </span>
            </div>
            <div className="relative">
              <MessageSquareCode className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                id="otp-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="482910"
                className="input-field pl-10 font-mono text-base font-bold tracking-[0.25em]"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="new-password" className="mb-1.5 block text-sm font-medium text-ink">
              Yeni şifrə
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Ən azı 6 simvol"
                className="input-field pl-10"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || secondsLeft === 0}
            className="btn-primary w-full"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Yenilənir...</span>
              </>
            ) : (
              <span>Şifrəni yenilə və təsdiqlə</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setStep(1);
              setOtpCode('');
              setErrorMsg(null);
            }}
            className="btn-secondary w-full"
          >
            Nömrəni dəyiş və ya yenidən kod istə
          </button>
        </form>
      )}

      <div className="mt-6 border-t border-border pt-5 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-navy hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Giriş səhifəsinə qayıt</span>
        </Link>
      </div>
    </AuthLayout>
  );
}
