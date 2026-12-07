import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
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
      setErrorMsg('Ad və soyadı tam daxil edin.');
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
      title="Yeni hesab müraciəti"
      subtitle="Məlumatları doldurun. Sistem rəhbəri təsdiqlədikdən sonra giriş açılacaq."
    >
      {errorMsg && (
        <div
          role="alert"
          className="mb-4 rounded-md border border-status-danger-border bg-status-danger-bg px-3 py-2.5 text-xs font-medium text-status-danger"
        >
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        <div>
          <label htmlFor="reg-name" className="label-field">
            Ad və soyad
          </label>
          <input
            id="reg-name"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Rəşad Məmmədov"
            className="input-field"
            required
          />
        </div>

        <div>
          <label htmlFor="reg-company" className="label-field">
            Şirkət adı (istəyə bağlı)
          </label>
          <input
            id="reg-company"
            type="text"
            autoComplete="organization"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Rəşad Trans MMC"
            className="input-field"
          />
        </div>

        <div>
          <label htmlFor="reg-phone" className="label-field">
            WhatsApp telefon nömrəsi
          </label>
          <input
            id="reg-phone"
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
          <label htmlFor="reg-password" className="label-field">
            Şifrə
          </label>
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 simvol"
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

        <div className="pt-1">
          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{isSubmitting ? 'Göndərilir...' : 'Müraciəti göndər'}</span>
          </button>
        </div>
      </form>

      <div className="mt-5 border-t border-border pt-4 text-xs text-ink-secondary">
        Hesabınız artıq aktivdir?{' '}
        <Link to="/login" className="font-semibold text-brand-navy hover:underline">
          Daxil olun
        </Link>
      </div>
    </AuthLayout>
  );
}
