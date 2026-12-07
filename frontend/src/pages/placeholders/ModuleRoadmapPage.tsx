import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileText, Truck, Wallet } from 'lucide-react';

interface ModuleRoadmapProps {
  moduleKey: 'TRIPS' | 'ZAYAVKA' | 'FINANCE';
}

const MODULE_INFO = {
  TRIPS: {
    sprint: 'Sprint 2',
    title: 'Reyslər, Möhürlü CMR və Canlı Lokasiya Tarixçəsi',
    description:
      'Yeni reys yaratma (canlı marja hesablanması), 1-klik status dəyişimi, möhürlü CMR şəkli yükləmə və kənar sürücülərdən gələn GPS / "B Planı" məkan tarixçəsi bu modulda yerləşir.',
    icon: Truck,
    features: [
      'Şəxsi sürücü seçildikdə avtomatik WhatsApp izləməsinin bağlanması (track_schedule = NONE)',
      '1-kliklə reys statusunun yenilənməsi (Yükləmədədir → Gömrükdədir → Yoldadır → Təhvil verildi)',
      'Möhürlü CMR şəkli yüklənən kimi statusun avtomatik "Təhvil sənədi (CMR) alındı" olması',
      'Kənar sürücüyə istənilən vaxt əlavə 1-klik WhatsApp lokasiya sorğusu göndərişi',
    ],
  },
  ZAYAVKA: {
    sprint: 'Sprint 2',
    title: '10 Saniyəlik Avtomatik PDF Zayavka Hazırlama',
    description:
      'Word faylında əl ilə nömrə və pasport düzəltmək əvəzinə, sürücünü seçdikdə bütün məlumatları avtomatik dolduran və şirkət möhürü ilə PDF çıxaran modul.',
    icon: FileText,
    features: [
      'Bazadakı sürücünü seçən kimi maşın, qoşqu və pasport məlumatlarının avtomatik dolması',
      'Canlı PDF önizləmə və maklerin şəffaf fonlu möhür/imza şəklinin əlavəsi',
      'Heç bir paylaşılan PDF-də maklerin daxili marjasının görünməməsi (100% məxfilik)',
      'Telefonda Web Share API ilə birbaşa WhatsApp-a 1-kliklə göndəriş',
    ],
  },
  FINANCE: {
    sprint: 'Sprint 3',
    title: 'İkivalyutalı Kassa və Maliyyə İdarəetməsi (USD $ & AZN ₼)',
    description:
      'ABŞ Dolları (USD $) və Azərbaycan Manatı (AZN ₼) üzrə tam ayrı balanslar, müştəri alacaqları, sürücü avansları və gecikən ödəniş xəbərdarlıqları.',
    icon: Wallet,
    features: [
      'USD ($) və AZN (₼) üzrə qarışmayan ayrı-ayrı alacaq, verəcək və xalis marja kartları',
      'Yolda verilən nağd və ya bank köçürməsi dizel avanslarının reys üzrə qeydiyyatı',
      'Ödəniş vaxtı (payment_due_date) keçmiş alacaqların qırmızı diqqət nişanı ilə vurğulanması',
      'Tarix və valyuta filtrli tam ödənişlər jurnalı',
    ],
  },
} as const;

export function ModuleRoadmapPage({ moduleKey }: ModuleRoadmapProps) {
  const info = MODULE_INFO[moduleKey];
  const Icon = info.icon;

  return (
    <div className="space-y-6">
      <div className="card-surface p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-brand-teal-soft px-3 py-1 text-xs font-semibold text-brand-teal">
          <span>{info.sprint} Modulu • API Contract Hazırdır</span>
        </div>

        <div className="mt-4 flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-navy text-white">
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-ink sm:text-2xl">{info.title}</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">{info.description}</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {info.features.map((feat) => (
            <div
              key={feat}
              className="flex items-start gap-2.5 rounded-xl border border-border bg-canvas p-3.5 text-xs leading-relaxed text-ink"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-status-success" />
              <span>{feat}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-5">
          <Link to="/crm" className="btn-primary">
            <span>İndi Sürücü və Müştəri Bazasını yoxla</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/dashboard" className="btn-secondary">
            <span>Panelə qayıt</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
