import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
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
      setErrorMsg('Düzgün +994 mobil nömrə daxil edin.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authService.forgotPassword({
        phone: normalizeAzPhone(phone),
      });
      setSecondsLeft(res.expires_in_sec || 300);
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
      setErrorMsg('6 rəqəmli təsdiq kodunu daxil edin.');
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
      }, 1500);
    } catch (err) {
      setErrorMsg(extractApiError(err).message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Şifrənin bərpası"
      subtitle={
        step === 1
          ? 'Qeydiyyatda olan nömrənizi daxil edin. WhatsApp üzərindən 6 rəqəmli təsdiq kodu göndəriləcək.'
          : `${phone} nömrəsinə göndərilən 6 rəqəmli kodu və yeni şifrəni daxil edin.`
      }
    >
      {errorMsg && (
        <div
          role="alert"
          className="mb-4 rounded-md border border-status-danger-border bg-status-danger-bg px-3 py-2.5 text-xs font-medium text-status-danger"
        >
          {errorMsg}
        </div>
      )}

      {successDone ? (
        <div className="rounded-md border border-status-success-border bg-status-success-bg p-4 text-xs text-ink">
          <p className="font-semibold text-status-success">Şifrə yeniləndi</p>
          <p className="mt-1 text-ink-secondary">
            Əvvəlki aktiv sessiyalar ləğv edildi. Giriş səhifəsinə yönləndirilirsiniz...
          </p>
        </div>
      ) : step === 1 ? (
        <form onSubmit={handleRequestOtp} className="space-y-4" noValidate>
          <div>
            <label htmlFor="otp-phone" className="label-field">
              Telefon nömrəsi
            </label>
            <input
              id="otp-phone"
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(formatAzPhoneInput(e.target.value))}
              placeholder="+994 50 123 45 67"
              className="input-field font-medium tabular"
              required
            />
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{isSubmitting ? 'Göndərilir...' : 'WhatsApp kodu göndər'}</span>
          </button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="space-y-4" noValidate>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="otp-code" className="text-xs font-medium text-ink-secondary">
                Təsdiq kodu (OTP)
              </label>
              <span className="text-xs font-medium text-ink-muted tabular">
                {secondsLeft > 0 ? formatCountdown(secondsLeft) : 'Vaxt bitdi'}
              </span>
            </div>
            <input
              id="otp-code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              className="input-field font-mono text-base font-semibold tracking-[0.2em] tabular"
              required
            />
          </div>

          <div>
            <label htmlFor="new-password" className="label-field">
              Yeni şifrə
            </label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 6 simvol"
              className="input-field"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || secondsLeft === 0}
            className="btn-primary w-full"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{isSubmitting ? 'Yenilənir...' : 'Şifrəni təsdiqlə'}</span>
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
            Yenidən kod göndər
          </button>
        </form>
      )}

      <div className="mt-5 border-t border-border pt-4 text-xs text-ink-secondary">
        <Link to="/login" className="font-semibold text-brand-navy hover:underline">
          Giriş səhifəsinə qayıt
        </Link>
      </div>
    </AuthLayout>
  );
}
