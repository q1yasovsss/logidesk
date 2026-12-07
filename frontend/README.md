# LogiDesk Frontend (v1.1 MVP)

**Məsul:** Məhəmməd Qiyasov  
**Tech Stack:** React 18 (Vite), TypeScript, Tailwind CSS, React Router v6, TanStack Query v5, Axios (30 günlük Refresh Token Rotation Queue), jsPDF, `browser-image-compression`.

## İşə Salmaq

```bash
cd frontend
npm install
npm run dev
```

Lokal ünvan: `http://localhost:5173`

## Backend İnteqrasiyası

Backend server (`http://localhost:5000/api/v1`) hazır olana qədər tətbiq **[API_CONTRACT.md](../docs/API_CONTRACT.md)** sənədinə 100% uyğun lokal Axios adapter (`src/mocks/mockAdapter.ts`) üzərində işləyir.

Real API serverə keçmək üçün `.env` faylında dəyişin:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_USE_MOCK_API=false
```

### Lokal Test Hesabları (`VITE_USE_MOCK_API=true` rejimində)

| Rol | Ad | Telefon | Şifrə |
| :--- | :--- | :--- | :--- |
| **Admin** | Məhəmməd Qiyasov | `+994 50 111 22 33` | `Admin2026!` |
| **Makler** | Rəşad Məmmədov | `+994 50 123 45 67` | `Makler2026!` |
| **Gözləyən Hesab** | Elvin Əliyev | `+994 55 222 33 44` | `Pilot2026!` |

- **Lokal OTP Simulyasiyası:** Şifrə sıfırlama zamanı göndərilən 6 rəqəmli kod brauzerin `Console` hissəsinə yazılır (həmçinin lokal test üçün `123456` qəbul edilir).
- **İctimai Sürücü Ekranı Testi:** `http://localhost:5173/loc/loc99jx450` (giriş tələb etməyən sürücü GPS və "B Planı" səhifəsi).

## Tamamlanmış Modullar

1. **Autentifikasiya və Təhlükəsizlik (`/login`, `/register`, `/pending-approval`, `/forgot-password`):**
   - `+994` telefon formatı, 30 günlük sessiya saxlama və avtomatik `/auth/refresh` token rotasiyası,
   - Pilot qeydiyyat nəzarəti və WhatsApp OTP ilə şifrə sıfırlama.
2. **Əməliyyat Paneli (`/dashboard`):**
   - Aktiv daşımalar, gözlənilən CMR sayı, `USD` və `AZN` marja göstəriciləri, gecikən alacaqlar və kənar sürücülərdən gələn son məkan bildirişləri.
3. **Reyslər və CMR İdarəetməsi (`/trips`):**
   - Yeni reys qeydiyyatı (canlı marja hesablanması, `Şəxsi` sürücü seçildikdə avtomatik izləmənin bağlanması),
   - 1-klik status dəyişimi, sıxılmış möhürlü CMR şəkli yükləmə, lokasiya tarixçəsi və əlavə WhatsApp məkan sorğusu göndərmə.
4. **Zayavka PDF Generatoru (`/zayavka`):**
   - Reys və ya sürücü seçimi ilə avtomatik doldurma (daxili marja gizli saxlanır),
   - Şirkət möhürü/imzası yükləmə (`POST /auth/stamp`), canlı A4 sənəd önizləməsi, Azərbaycan şriftlərini dəstəkləyən yüksək keyfiyyətli PDF çıxarışı və Web Share API ilə paylaşım.
5. **İkivalyutalı Kassa (`/finance`):**
   - `USD ($)` və `AZN (₼)` üzrə ayrı-ayrı balans panelləri, vaxtı keçmiş alacaq xəbərdarlığı, ödəniş/avans qeydiyyatı və filtrli ödənişlər jurnalı.
6. **Baza və Sürücü Sənəd Qalereyası (`/crm`):**
   - `Kənar` və `Şəxsi` sürücü bazası, kateqoriyasız toplu sənəd qalereyası (`max 1200px` brauzer sıxılması və Web Share API ilə göndəriş),
   - Telefon nömrəsi məcburi olmayan (`phone: null`) məxfi yük yiyələri qeydiyyatı.
7. **İctimai Sürücü Lokasiya Ekranı (`/loc/:token`) və Admin Hesab Təsdiqi (`/admin/brokers`):**
   - Girişsiz sürücü GPS göndərişi + 8 saniyəlik avtomatik "B Planı" düymələri (`Gömrükdəyəm`, `Yoldayam`, `Boşaltmadayam`, `Problem / Gecikmə var`),
   - Admin üçün yeni makler hesablarını aktivləşdirmə və dayandırma cədvəli.
