# LogiDesk — Makler Əməliyyat və Maliyyə İdarəetmə Sistemi (v1.1 MVP)

**LogiDesk** — Azərbaycan – Rusiya – Türkiyə – MDB istiqamətlərində beynəlxalq TIR yükdaşımalarını təşkil edən maklerlər, dispetçerlər və kiçik/orta logistika şirkətləri üçün hazırlanmış B2B əməliyyat və ikivalyutalı maliyyə idarəetmə platformasıdır.

## Həll Olunan Əsas Problemlər

1. **Zayavka Xaosu → 10 Saniyəlik PDF:** Sürücü məlumatlarının avtomatik doldurulması, möhür əlavəsi və 1-klik WhatsApp paylaşımı.
2. **Maliyyə Qarışıqlığı → İkivalyutalı Kassa (`USD $` & `AZN ₼`):** Müştəri alacaqları, sürücü verəcəkləri, avanslar, gecikən ödənişlər və xalis marja hesabatı.
3. **Sənəd İtkisi → Açıq CMR Təqibi:** Möhürlü təhvil sənədinin (CMR) status izlənməsi və reys kartından birbaşa yüklənməsi.
4. **Qalereya Axtarışı → Sürücü Sənəd Qalereyası:** Kateqoriyasız toplu şəkil yükləmə (brauzerdə sıxılma ilə) və Web Share API ilə sürətli göndəriş.
5. **Kənar Sürücü Nəzarəti → Avtomatik WhatsApp + Lokasiya (+ GPS "B Planı"):** Kənar (`EXTERNAL`) sürücülərə planlı WhatsApp sorğusu, tək-klik GPS koordinatı və şəbəkə/GPS problemi olduqda 3 iri ehtiyat status düyməsi.

---

## Layihə Strukturu

```text
logidesk/
├── docs/
│   ├── TECHNICAL_SPEC.md    # Tam texniki sənədləşmə, biznes qaydaları, DB sxemi və 4 həftəlik plan (v1.1)
│   └── API_CONTRACT.md      # Frontend ↔ Backend rəsmi REST API müqaviləsi (v1.1)
├── frontend/                # React 18+ (Vite), Tailwind CSS, TanStack Query (Məhəmməd Qiyasov)
└── backend/                 # Node.js, Express/NestJS, TypeScript, PostgreSQL + Prisma (Cəlil)
```

---

## Texnologiya Yığını (Tech Stack)

| Təbəqə | Texnologiya | Məsul Şəxs |
| :--- | :--- | :--- |
| **Frontend (SPA)** | React 18+ (Vite), Tailwind CSS, React Router, TanStack Query | Məhəmməd Qiyasov |
| **Frontend Auth & PDF** | Axios Interceptors (30g Refresh), jsPDF, browser-image-compression | Məhəmməd Qiyasov |
| **Backend (REST API)** | Node.js + Express.js (və ya NestJS) + TypeScript | Cəlil |
| **Verilənlər Bazası** | PostgreSQL + Prisma ORM | Cəlil |
| **Fayl Yaddaşı (Storage)** | Cloudflare R2 (və ya Supabase Storage / S3 — Private Presigned URL) | Cəlil |
| **Avtomatik Mesajlaşma** | `node-cron` + WhatsApp Cloud API / Green-API | Cəlil |
| **Reverse Geocoding** | OpenStreetMap Nominatim / BigDataCloud API | Cəlil |

---

## Sənədlər

- 📘 **[Texniki Sənədləşmə (v1.1)](./docs/TECHNICAL_SPEC.md)** — Məhsul konsepsiyası, UI/UX dizayn sistemi, verilənlər bazası sxemi, sprint planı və təhlükəsizlik tələbləri.
- 🔌 **[API Contract (v1.1)](./docs/API_CONTRACT.md)** — Bütün endpointlər, JSON sorğu/cavab formatları, ENUM-lar, 30 günlük sessiya və WhatsApp OTP axını.

---

## Branch Strategiyası

- `main` — Stabil əsas branch və ortaq sənədləşmə (`docs/`)
- `frontend` — Frontend inkişaf branch-ı (Məhəmməd Qiyasov)
- `backend` — Backend inkişaf branch-ı (Cəlil)
