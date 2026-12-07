# LogiDesk Frontend (v1.1 MVP — Sprint 1)

**Məsul:** Məhəmməd Qiyasov  
**Tech Stack:** React 18+ (Vite), TypeScript, Tailwind CSS, React Router, TanStack Query, Axios (30 günlük Refresh Token Interceptor), jsPDF, `browser-image-compression`.

## İşə Salmaq (Lokal İnkişaf)

```bash
cd frontend
npm install
npm run dev
```

Brauzerdə açın: `http://localhost:5173`

## Mock API və Real Backend Keçidi

İlkin mərhələdə Backend hazır olana qədər sistem **[API_CONTRACT.md](../docs/API_CONTRACT.md)** sənədinə 100% uyğun lokal Axios Mock Adapter ilə işləyir (bütün dəyişikliklər `localStorage`-da saxlanır).

Real Backend (`http://localhost:5000/api/v1`) işə düşdükdə `.env` faylında yalnız bir sətri dəyişmək kifayətdir:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_USE_MOCK_API=false
```

### Demo Test Hesabları (`VITE_USE_MOCK_API=true` rejimində)

| Rol | Ad | Telefon | Şifrə |
| :--- | :--- | :--- | :--- |
| **Admin (Pilot Nəzarəti)** | Məhəmməd Qiyasov | `+994 50 111 22 33` | `Admin2026!` |
| **Aktiv Makler** | Rəşad Məmmədov | `+994 50 123 45 67` | `Makler2026!` |
| **Təsdiq Gözləyən Hesab** | Elvin Əliyev | `+994 55 222 33 44` | `Pilot2026!` |

## Sprint 1 Tamamlanmış Modullar

- Göz yormayan LogiDesk rəng palitrası (`#1B365D`, `#0F766E`, `#F8FAFC`, `#FFFFFF`, `#1E293B`, `#059669`, `#D97706`, `#DC2626`)
- Mobil-First Layout: Telefonda **5 ikonlu Alt Menyu (Bottom Tab Bar, >=56px)**, kompüterdə **Sol Menyu (Sidebar)**
- `+994` maskalı Giriş, 30 günlük sessiya (**"Məni yadda saxla"** + Axios Silent Refresh Token Rotation Queue)
- Pilot Qeydiyyat müraciəti və sakit **"Hesabınız təsdiq gözləyir"** ekranı
- 2 addımlı **WhatsApp OTP ilə Şifrə Bərpası** (5 dəqiqəlik geri sayım taymeri ilə)
- **Mini Admin Panel** (`/admin/brokers`): Pilot müraciətləri 1 kliklə **Aktiv et** / **Dayandır**
- **Baza (CRM)** (`/crm`):
  - **Sürücülər:** `Kənar sürücü` / `Şəxsi sürücü` filtri, axtarış, yaratma/redaktə/silmə və WhatsApp keçidi
  - **Yük Yiyələri:** Nömrəsiz məxfi işləmə dəstəyi (`phone: null`) və ödəniş/etibarlılıq qeydləri
- **Panel (Dashboard)** (`/dashboard`): Aktiv reyslər, gözlənilən CMR sənədləri, `USD $` və `AZN ₼` aylıq xalis qazanc və son sürücü məkan yeniləmələri
