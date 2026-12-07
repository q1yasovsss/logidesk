# LogiDesk — Texniki Sənədləşmə (v1.1 MVP)

> **B2B Logistika İdarəetmə Platforması • Beynəlxalq TIR Yükdaşıma Maklerləri üçün Sistem Arxitekturası, Məhsul Planı, Verilənlər Bazası Sxemi və İcra Bələdçisi**

Bu sənəd Azərbaycan – Rusiya – Türkiyə – MDB istiqamətlərində beynəlxalq avtomobil yükdaşımalarını təşkil edən makler və dispetçerlər üçün hazırlanan **LogiDesk** platformasının MVP (Minimum Viable Product) versiyasının vahid texniki bələdçisidir. Sənəd sahədə real maklerlərlə aparılmış müsahibələr və demo testlərinin nəticələrinə əsaslanır və **Frontend (Məhəmməd Qiyasov)** ilə **Backend (Cəlil)** komandalarının paralel, konfliktsiz işləməsi üçün tam arxitektura, autentifikasiya təhlükəsizliyi və API Contract razılaşmasını müəyyən edir.

| Parametr | Təsvir |
| :--- | :--- |
| **Layihənin Adı** | LogiDesk — Makler Əməliyyat və Maliyyə İdarəetmə Sistemi |
| **Sənədin Versiyası** | v1.1 (MVP — Pilot Təsdiqi, 30 Günlük Sessiya və WhatsApp OTP əlavə edilib) |
| **Tarix** | 7 Dekabr 2026 |
| **Frontend İnkişafı** | Məhəmməd Qiyasov (UI/UX, SPA, PDF Zayavka, Sənəd Sıxılması, Web Share, Auth) |
| **Backend İnkişafı** | Cəlil (REST API, PostgreSQL, Auth/OTP, Cron Avtomatlaşdırma, WhatsApp Bot, Storage) |
| **Hədəf Auditoriya** | Fərdi TIR maklerləri, dispetçerlər və kiçik/orta logistika şirkətləri |
| **Əsas Valyutalar (MVP)** | ABŞ Dolları (`USD $`) və Azərbaycan Manatı (`AZN ₼`) |
| **Prioritet Prinsiplər** | 100% Müştəri Məxfiliyi • Göz Yormayan Rahat İnterfeys • Avtomatik İzləmə |

> **v1.1 Yenilənməsi — Giriş və Pilot Təhlükəsizliyi:**
> 1. **Pilot Qeydiyyat Limiti (Admin Təsdiqi):** Yeni qeydiyyatdan keçən maklerlər `PENDING_APPROVAL` statusunda yaradılır; WhatsApp API limitini qorumaq üçün hesabı yalnız Admin (Məhəmməd / Cəlil) aktivləşdirə bilir.
> 2. **30 Günlük Uzun Sessiya (Refresh Token):** Makler telefonda hər gün şifrə yazmasın deyə Access Token (30 dəq) + 30 günlük Refresh Token rotasiyası tətbiq olunur.
> 3. **WhatsApp OTP Şifrə Sıfırlama:** Email yerinə maklerin telefon nömrəsinə WhatsApp üzərindən 6 rəqəmli təsdiq kodu (OTP) göndərməklə şifrə bərpası təmin edilir.

---

## 1. Məhsul Konsepsiyası və Biznes Qaydaları

LogiDesk yeni bir yük birjası və ya WhatsApp-ı əvəz edən mesajlaşma tətbiqi deyil. Maklerlər gündəlik danışıqları və yük tapma prosesini yenə WhatsApp üzərindən aparırlar. LogiDesk onların arxa planda ən çox vaxtını aparan, səhvə və maliyyə itkisinə yol açan əməliyyat xaosunu (Word-də Zayavka yığmaq, dəftərdə borc-avans hesablamaq, qalereyada pasport şəkli axtarmaq, CMR izləmək və kənar sürücülərdən yer soruşmaq) saniyələrə endirən şəxsi B2B idarəetmə sistemidir.

### 1.1. Həll Olunan 5 Kritik Problem

1. **Zayavka Xaosu → 10 Saniyəlik PDF:** Hər reysdə sürücü sənədlərini qalereyadan tapıb köhnə Word faylında əl ilə redaktə etmək 15–20 dəqiqə aparır və nömrə/tarix səhvlərinə səbəb olur.
2. **Maliyyə Qarışıqlığı → İkivalyutalı Kassa:** Nağd, bank köçürməsi, yolda verilən dizel avansları və USD/AZN qarışıqlığı nəticəsində makler real xalis qazancını və gecikən ödənişləri itirir.
3. **Sənəd İtkisi → Açıq CMR Təqibi:** Sürücü yükü təhvil verdikdən sonra möhürlü CMR-in gəlib-gəlmədiyi WhatsApp qruplarında itir, nəticədə yük yiyəsindən ödəniş gecikir.
4. **Qalereya Axtarışı → Sürücü Sənəd Qalereyası:** Hər yeni reysdə yük yiyəsinə sürücünün pasport, sürücülük vəsiqəsi və texpasport şəkillərini göndərmək üçün köhnə yazışmalar axtarılır.
5. **Kənar Sürücü Nəzarəti → Avtomatik WhatsApp + Lokasiya:** Şəxsi parkda olmayan (kənar) TIR sürücülərinin harada olduğunu öyrənmək üçün makler gün ərzində onlarla zəng və mesaj yazmalı olur.

### 1.2. Sistemin Toxunulmaz Biznes Qaydaları

| Qayda | Sistem Davranışı | Texniki Təsir |
| :--- | :--- | :--- |
| **Müştəri Məxfiliyi** | Yük yiyəsinin telefon nömrəsi məcburi deyil. Makler özünün dərhal tanıdığı adla (məs: `'Xaçmaz Alma — Rəşad'`) qeydiyyat aparır. | `clients.phone` sütunu `NULLABLE` olur. Heç bir paylaşılan sənəddə maklerin marjası görünmür. |
| **Şəxsi vs. Kənar Sürücü** | Şəxsi TIR-ların öz GPS sistemi olduğundan onlara avtomatik mesaj göndərilmir. Yalnız kənar sürücülər izləmə axınına qoşulur. | `drivers.driver_type` ENUM (`'OWN'`, `'EXTERNAL'`). Cron job yalnız `EXTERNAL` sürücüləri filtr edir. |
| **İkivalyutalı MVP** | İlkin versiyada bütün maliyyə əməliyyatları yalnız USD (`$`) və AZN (`₼`) ilə aparılır. RUB və TRY V2 mərhələsinə saxlanılır. | `currency` ENUM (`'USD'`, `'AZN'`). Kassa hesabatı hər valyutanı ayrı balans kimi göstərir. |
| **Təhlükəsiz Sürücü İzləməsi** | Sürücü linki açanda GPS icazəsi verilməsə və ya Rusiya yollarında şəbəkə zəif olsa, "B Planı" (3 iri düymə) işə düşür. | `POST /api/v1/loc/:token` həm koordinat (`GPS`), həm də ehtiyat düymə statusunu (`FALLBACK_BUTTON`) qəbul edir. |
| **Sadə Sənəd Qalereyası** | Sürücü sənədləri kateqoriyalara bölünmədən (pasport/prava qarışdırma riski olmadan) tək qalereyada birdəfəlik saxlanır. | `driver_documents` cədvəlində `doc_type` yoxdur. Toplu yükləmə və 1-klik WhatsApp paylaşımı işləyir. |
| **Pilot Qeydiyyat Nəzarəti** | Pilot dövründə kənar şəxslər boş hesab açıb WhatsApp API limitini xərcləməsin deyə qeydiyyatlar Admin təsdiqindən keçir. | `brokers.status` DEFAULT `'PENDING_APPROVAL'`. Yalnız `'ACTIVE'` hesablar sistemə daxil ola və mesaj göndərə bilər. |
| **30 Günlük Sessiya & OTP** | Makler gündəlik şifrə yazmaqdan azad edilir ("Məni yadda saxla"); şifrə unudulduqda WhatsApp-a 6 rəqəmli kod (OTP) gedir. | `refresh_tokens` (30 gün) və `otp_codes` (5 dəq müddət, rate-limit) cədvəlləri əlavə olunur. |

---

## 2. UI/UX Prinsipləri və Dizayn Sistemi (Frontend)

Maklerlər sistemi gün ərzində həm yolda telefonla, həm də ofisdə kompüterlə uzun saatlar istifadə edəcəklər. Buna görə əsas məqsəd funksiyaları bir-birinin üstünə yığmadan, göz yormayan, sakit və intuitiv bir interfeys qurmaqdır. İstifadəçi hər hansı əsas əməliyyatı maksimum **2–3 kliklə** tamamlamalıdır.

### 2.1. Göz Yormayan Rəng Palitrası

| Rol | Rəng Adı | HEX Kodu | İstifadə Sahəsi |
| :--- | :--- | :--- | :--- |
| **Əsas Brend (Primary)** | Dərin Göy (Deep Navy) | `#1B365D` | Başlıqlar, əsas düymələr, aktiv menyu elementləri |
| **Vurğu (Accent)** | Sakit Firuzəyi (Deep Teal) | `#0F766E` | İkinci dərəcəli düymələr, PDF yarat, aktiv linklər |
| **Arxa Fon (Canvas)** | Yumşaq Açıq Boz | `#F8FAFC` | Bütün səhifələrin əsas fonu (parlaq ağ əvəzinə) |
| **Kart Fonu (Surface)** | Təmiz Ağ | `#FFFFFF` | Məlumat kartları, cədvəllər, modallar (incə `#E2E8F0` çərçivə ilə) |
| **Əsas Mətn** | Tünd Şifer (Dark Slate) | `#1E293B` | Oxunaqlı mətnlər (sərt qara `#000000` əvəzinə) |
| **Uğurlu / Ödənilib** | Zümrüd Yaşıl (Emerald) | `#059669` | Təhvil sənədi (CMR) alındı, ödəniş tamamlandı, xalis qazanc |
| **Gözləmədə / Diqqət** | Yumşaq Kəhrəba (Amber) | `#D97706` | CMR gözlənilir, təsdiq gözləyən hesab, GPS oflayn statusu |
| **Gecikmə / Problem** | Sakit Qırmızı (Soft Rose) | `#DC2626` | Ödəniş vaxtı keçib, sürücü problem bildirdi |

### 2.2. Naviqasiya, Giriş və Ekran Strukturu

- **0. Giriş və Təsdiq Ekranları (Auth):** Telefon nömrəsi (`+994` maskalı) + Şifrə ilə giriş, "Məni yadda saxla" (default aktiv), Qeydiyyat formu, "Hesabınız təsdiq gözləyir" sakit gözləmə ekranı və 2 addımlı "Şifrəni unutdum (WhatsApp OTP)" ekranı.
- **1. Panel (Dashboard):** Gündəlik xülasə: aktiv reyslər, kənar sürücülərdən gələn son məkan yeniləmələri, gözlənilən möhürlü CMR-lər, gecikən ödənişlər və USD/AZN üzrə aylıq xalis qazanc.
- **2. Reyslər (Trips):** Bütün aktiv və tamamlanmış reyslərin filtrli siyahısı. Şəxsi və kənar sürücü nişanı (badge), 1-klik status yeniləməsi, CMR şəkli yükləmə/baxış və reysə məxsus lokasiya tarixçəsi.
- **3. Zayavka (PDF):** 10 saniyəlik avtomatik Zayavka hazırlama ekranı. Sürücünü seçdikdə məlumatlar avtomatik dolur; canlı PDF önizləmə, möhür/imza əlavəsi, yükləmə və 1-klik WhatsApp paylaşımı.
- **4. Kassa (Maliyyə):** USD (`$`) və AZN (`₼`) ayrı bloklarda olmaqla alacaqlar (yük yiyəsi), verəcəklər (sürücü), avans əlavəetmə (Nağd / Köçürmə), qalıq borc və xalis marja hesablanması.
- **5. Baza (CRM):** İki alt-bölmədən ibarətdir: Sürücülər (`Şəxsi` / `Kənar` filtri + Sənəd Qalereyası) və Yük Yiyələri (nömrəsiz işləmə dəstəyi + etibarlılıq qeydləri).
- **6. Mini Admin Panel (Pilot Nəzarəti):** Yalnız `ADMIN` rolu olan komanda üzvləri (Məhəmməd və Cəlil) üçün görünən sadə siyahı: yeni müraciət edən maklerləri 1 kliklə "Aktiv et" və ya "Dayandır" düyməsi.

> **Mobil İstifadə və Erqonomika Tələbləri:**
> - **Mobil-First Layout:** Telefonda alt naviqasiya menyusu (Bottom Tab Bar — 5 ikon), kompüterdə isə yığcam sol menyu (Sidebar) işləyir.
> - **Toxunma Rahatlığı:** Bütün düymələr minimum `44x44px` ölçüdə olmalıdır. Sürücünün açdığı lokasiya səhifəsində isə düymələr minimum `56px` hündürlüyündə, yüksək kontrastlı olmalıdır.
> - **Açıq Dil Standartı:** Bütün interfeysdə dolaşıq qısaltmalardan qaçılmalıdır. Məsələn, CMR statusu aydın şəkildə *"Sürücüdən möhürlü təhvil sənədi (CMR) gözlənilir"* və *"Təhvil sənədi (CMR) alındı"* kimi yazılır.

---

## 3. Əsas Modulların Detallı İş Prinsipi

### 3.1. Kənar Sürücülər üçün Avtomatik WhatsApp + Lokasiya İzləmə Axını

1. **Addım 1 — Avtomatik Filtr və Qrafik:** Reys yaradılanda sürücünün tipi yoxlanılır. Əgər `driver_type = 'OWN'` (Şəxsi sürücü) isə avtomatik izləmə bağlanır (makler öz GPS proqramından baxır). Əgər `driver_type = 'EXTERNAL'` (Kənar sürücü) isə makler sorğu qrafikini seçir: Gündə 1 dəfə (`10:00`), Gündə 2 dəfə (`10:00` və `18:00`), yaxud Göndərmə (`NONE`).
2. **Addım 2 — Avtomatik Mesaj Göndərişi:** Backend-dəki Cron Job seçilmiş saatda aktiv reysdə olan kənar sürücülərə WhatsApp API (WhatsApp Business Cloud API və ya Green-API / Evolution API) üzərindən avtomatik mesaj göndərir:
   > *"Salam, [Bakı – Moskva] yükü üzrə hazırda haradasınız? Zəhmət olmasa dayanacaqda bu linkə daxil olub yerinizi bildirin: https://logidesk.az/loc/a9xK2m"*
3. **Addım 3 — Tək-Klik GPS Məkanı (Əsas Yol):** Sürücü linki açanda heç bir giriş (login) və ya proqram yükləməsi tələb olunmur. Ekranda iri **"📍 Məkanı Avtomatik Göndər"** düyməsi görünür. Sürücü basanda telefon GPS icazəsi istəyir, koordinatlar (`lat`, `lng`) serverə ötürülür. Server koordinatı şəhər/ərazi adına çevirir (Reverse Geocoding — məs: `"Voronej ətrafı, M-4 yolu"`) və maklerin panelinə yazır.
4. **Addım 4 — GPS "B Planı" (Ehtiyat Düymələr):** Əgər sürücü səhvən GPS icazəsini rədd edərsə, Rusiya ərazisində GPS bloklanarsa və ya koordinat 8 saniyəyə tapılmazsa, eyni ekranda aşağıda yerləşən 3 iri ehtiyat düymə dərhal işə yarayır: **`[Gömrükdəyəm]`**, **`[Yoldayam]`**, **`[Boşaltmadayam]`** (və əlavə olaraq yalnız maklerə siqnal verən **`[Problem / Gecikmə var]`** düyməsi).
5. **Addım 5 — Makler Panelində Canlı Görünüş:** Məlumat göndərilən kimi maklerin panelində həmin reysin kartında yaşıl/firuzəyi nişanla görünür: `"Son yenilənmə: 10:14 — Voronej ətrafı (GPS)"` və ya `"10:15 — Gömrükdəyəm (Düymə)"`.

### 3.2. Sürücü Sənəd Qalereyası (Bir Dəfə Yüklə, Həmişə İstifadə Et)

- **Kateqoriyasız Toplu Yükləmə:** Makler sürücüdən WhatsApp-da aldığı sənəd şəkillərini (pasport, sürücülük vəsiqəsi, maşın və qoşqu texpasportu) sürücü profilindəki "Sənədlər" bölməsinə tək düymə ilə toplu şəkildə yükləyir. Kateqoriya seçimi tələb olunmur.
- **Brauzerdə Şəkil Sıxılması:** Frontend yüklənməzdən əvvəl şəkilləri avtomatik sıxır (`max 1200px`, `~200–300 KB`).
- **Məxfi Yaddaş:** Backend şəkilləri gizli (private) bulud yaddaşında (Cloudflare R2 və ya Supabase Storage) saxlayır. Yalnız həmin maklerin JWT tokeni ilə qısamüddətli (1 saatlıq Presigned URL) giriş verilir.
- **1-Klik Göndəriş:** Telefonda Web Share API ilə birbaşa WhatsApp-a ötürülür, kompüterdə isə tək kliklə yüklənir və ya kopyalanır.

### 3.3. CMR (Möhürlü Təhvil Sənədi) İdarəetməsi

Yük boşaldıldıqdan sonra sürücü möhürlənmiş CMR qaiməsinin şəklini WhatsApp-dan maklerə göndərir. Makler reys kartında **"Möhürlü CMR Yüklə"** düyməsinə basıb həmin şəkli reysə əlavə edir. Şəkil yüklənən kimi reysin CMR statusu avtomatik olaraq `PENDING` (*"Sürücüdən möhürlü təhvil sənədi (CMR) gözlənilir"*) vəziyyətindən `RECEIVED` (*"Təhvil sənədi (CMR) alındı"*) vəziyyətinə keçir.

### 3.4. İkivalyutalı Kassa (`USD $` və `AZN ₼`)

MVP mərhələsində sistem yalnız iki əsas valyutanı — `USD ($)` və `AZN (₼)` dəstəkləyir. Hər reys yaradılanda müştəri qiymətinin valyutası və sürücü qiymətinin valyutası ayrıca qeyd oluna bilir. Hər ödəniş qeydində istiqamət (`INCOMING_CLIENT` / `OUTGOING_DRIVER`), üsul (`CASH` / `TRANSFER`), məbləğ, valyuta və tarix yazılır. Ödəniş vaxtı (`payment_due_date`) keçmiş və hələ bağlanmamış alacaqlar Kassada qırmızı xəbərdarlıqla çıxır.

### 3.5. Giriş, Pilot Təsdiqi, 30 Günlük Sessiya və WhatsApp OTP Şifrə Bərpası

1. **Pilot Qeydiyyat Nəzarəti (Admin Təsdiqi):** Qeydiyyatdan keçən maklerin hesabı `status = 'PENDING_APPROVAL'` kimi yaranır. Admin (Məhəmməd və ya Cəlil) təsdiq etdikdə status `'ACTIVE'` olur.
2. **30 Günlük Uzun Sessiya ("Məni yadda saxla"):** Uğurlu giriş zamanı Backend 2 token verir: qısamüddətli Access Token (30 dəqiqə) və uzunmüddətli Refresh Token (30 gün). Access Token-in vaxtı bitdikdə Frontend-dəki interceptor istifadəçini sistemdən atmadan arxa planda `/api/v1/auth/refresh` çağırıb yeni token alır.
3. **WhatsApp OTP ilə Şifrə Sıfırlama:** Backend yalnız bazada mövcud və `'ACTIVE'` olan nömrəyə WhatsApp API üzərindən 6 rəqəmli təsdiq kodu (OTP) göndərir (etibarlılıq müddəti: 5 dəqiqə, bazada hash-lənmiş saxlanır). Şifrə yeniləndikdə əvvəlki bütün aktiv Refresh Token-lər sıfırlanır.

---

## 4. Texniki Arxitektura və Texnologiya Seçimi (Tech Stack)

| Təbəqə | Tövsiyə Olunan Texnologiya | Məsul Şəxs | Seçim Səbəbi |
| :--- | :--- | :--- | :--- |
| **Frontend (SPA)** | React 18+ (Vite), Tailwind CSS, React Router, TanStack Query | Məhəmməd Qiyasov | Sürətli inkişaf, mobil-first komponentlər, API keşləməsi |
| **Frontend Auth & PDF** | Axios Interceptors (30g refresh), jsPDF, browser-image-compression | Məhəmməd Qiyasov | Kəsintisiz sessiya yeniləməsi, 10 saniyəlik PDF və şəkil sıxılması |
| **Backend (REST API)** | Node.js + Express.js (və ya NestJS) + TypeScript | Cəlil | JavaScript ekosistemi ilə vahid dil, sürətli API yazımı |
| **Verilənlər Bazası** | PostgreSQL + Prisma ORM | Cəlil | Maliyyə əməliyyatları üçün ACID dəqiqliyi, güclü əlaqələr |
| **Fayl Yaddaşı (Storage)** | Cloudflare R2 (və ya Supabase Storage / S3) | Cəlil | 10 GB pulsuz limit, çıxış trafiki (egress) pulsuz, private URL |
| **Avtomatik Mesajlaşma** | `node-cron` + WhatsApp Cloud API / Green-API | Cəlil | Kənar sürücülərə lokasiya sorğusu + OTP şifrə sıfırlama mesajları |
| **Reverse Geocoding** | OpenStreetMap Nominatim (və ya BigDataCloud Free API) | Cəlil | Koordinatı (`lat`/`lng`) oxunaqlı şəhər/yol adına çevirmək üçün |
| **Deploy & Hostinq** | Frontend: Vercel \| Backend & DB: Railway / Render / VPS | Birgə | Avtomatik GitHub CI/CD, HTTPS (GPS və Secure Cookie üçün məcburi!) |

> **⚠️ TEXNİKİ XƏBƏRDARLIQ — HTTPS MƏCBURİYYƏTİ:**
> Brauzerlərin Geolocation API-si (`navigator.geolocation`) və Refresh Token üçün `HttpOnly Secure Cookie` mexanizmi **YALNIZ HTTPS** üzərində işləyir. Buna görə həm Frontend (`https://logidesk.az`), həm də Backend (`https://api.logidesk.az`) mütləq SSL sertifikatı ilə yayımlanmalıdır.

---

## 5. Verilənlər Bazası Sxemi (Database Schema)

Bütün cədvəllər **multi-tenant (çox-maklerli)** arxitektura ilə qurulub: hər bir əməliyyat sətri `broker_id` ilə konkret maklerə bağlanır. Backend bütün SQL/Prisma sorğularında mütləq `WHERE broker_id = req.user.id` yoxlaması tətbiq etməlidir ki, heç bir makler digərinin məlumatını görə bilməsin.

### 5.1. Əsas ENUM Tipləri (PostgreSQL / Prisma v1.1)

```prisma
enum broker_role {
  BROKER
  ADMIN
}

enum account_status {
  PENDING_APPROVAL
  ACTIVE
  SUSPENDED
}

enum otp_purpose {
  PASSWORD_RESET
  PHONE_VERIFY
}

enum driver_type {
  OWN
  EXTERNAL
}

enum currency_code {
  USD
  AZN
}

enum trip_status {
  LOADING
  CUSTOMS
  IN_TRANSIT
  UNLOADING
  DELIVERED
  CANCELLED
}

enum cmr_status {
  PENDING
  RECEIVED
}

enum track_schedule {
  NONE
  ONCE_DAILY
  TWICE_DAILY
}

enum location_source {
  GPS
  FALLBACK_BUTTON
  MANUAL_BROKER
}

enum payment_dir {
  INCOMING_CLIENT
  OUTGOING_DRIVER
}

enum payment_method {
  CASH
  TRANSFER
}
```

### 5.2. Cədvəllər və Sütunlar

| Cədvəl | Əsas Sütunlar | Açıqlama və İndekslər |
| :--- | :--- | :--- |
| **`brokers`** | `id` (UUID PK), `full_name`, `company_name` (NULL), `phone` (UNIQUE), `password_hash`, `role` (`broker_role` DEFAULT `'BROKER'`), `status` (`account_status` DEFAULT `'PENDING_APPROVAL'`), `approved_at` (NULL), `stamp_image_url` (NULL), `created_at` | Sistemdən istifadə edən maklerlər və adminlər. Pilot dövründə yalnız `status='ACTIVE'` olanlar giriş edə bilir. |
| **`refresh_tokens`** | `id` (UUID PK), `broker_id` (FK), `token_hash` (UNIQUE), `device_info` (NULL), `expires_at` (NOW + 30 gün), `revoked_at` (NULL), `created_at` | 30 günlük uzun sessiya ("Məni yadda saxla"). Token rotasiyası və cihazdan çıxış (logout) üçün istifadə olunur. |
| **`otp_codes`** | `id` (UUID PK), `phone`, `code_hash`, `purpose` (`otp_purpose`), `attempts` (INT DEFAULT 0), `expires_at` (NOW + 5 dəq), `is_used` (BOOL DEFAULT FALSE), `created_at` | WhatsApp üzərindən şifrə sıfırlama üçün 6 rəqəmli OTP kodları. İndeks: `(phone, created_at)`. Max 5 səhv cəhd. |
| **`clients`** | `id` (UUID PK), `broker_id` (FK), `display_name` (NOT NULL), `phone` (NULLABLE), `notes`, `created_at` | Yük yiyələri. Məxfilik qaydasına görə `phone` boş qala bilər; `display_name` maklerin tanıdığı addır. |
| **`drivers`** | `id` (UUID PK), `broker_id` (FK), `full_name`, `phone`, `driver_type` (`'OWN'`\|`'EXTERNAL'`), `truck_plate`, `trailer_plate`, `truck_type`, `passport_no`, `license_no`, `notes`, `created_at` | Sürücülər bazası. `driver_type` avtomatik WhatsApp sorğusunun göndərilib-göndərilməyəcəyini təyin edir. |
| **`driver_documents`** | `id` (UUID PK), `broker_id` (FK), `driver_id` (FK), `file_key`, `file_name`, `mime_type`, `file_size_kb`, `uploaded_at` | Sürücü Sənəd Qalereyası. `doc_type` yoxdur (kateqoriyasız). Fayl özü R2/S3-də saxlanır. |
| **`trips`** | `id` (UUID PK), `broker_id` (FK), `trip_code`, `client_id` (FK), `driver_id` (FK), `origin`, `destination`, `cargo_desc`, `weight_tons`, `client_price` (DECIMAL), `client_currency` (`'USD'`\|`'AZN'`), `driver_price` (DECIMAL), `driver_currency` (`'USD'`\|`'AZN'`), `status` (`trip_status`), `cmr_status` (`'PENDING'`\|`'RECEIVED'`), `cmr_file_key` (NULL), `track_schedule` (`track_schedule`), `payment_due_date` (DATE), `created_at` | Əsas reyslər cədvəli. Marja (`client_price - driver_price`) eyni valyutada avtomatik hesablanır. İndeks: `(broker_id, status)`. |
| **`location_tokens`** | `id` (UUID PK), `trip_id` (FK), `token` (VARCHAR UNIQUE), `expires_at`, `is_used` (BOOL), `created_at` | Avtomatik WhatsApp mesajlarında kənar sürücüyə göndərilən qısa təhlükəsiz link tokenləri (48 saat etibarlı). |
| **`trip_locations`** | `id` (UUID PK), `trip_id` (FK), `source` (`'GPS'`\|`'FALLBACK_BUTTON'`\|`'MANUAL_BROKER'`), `latitude` (NULL), `longitude` (NULL), `location_label`, `fallback_status` (NULL), `is_problem` (BOOL DEFAULT FALSE), `note` (NULL), `created_at` | Sürücüdən gələn məkan və ya "B Planı" düymə qeydlərinin tarixçəsi. Makler panelində xronoloji görünür. |
| **`payments`** | `id` (UUID PK), `broker_id` (FK), `trip_id` (FK), `direction` (`'INCOMING_CLIENT'`\|`'OUTGOING_DRIVER'`), `amount` (DECIMAL), `currency` (`'USD'`\|`'AZN'`), `method` (`'CASH'`\|`'TRANSFER'`), `is_advance` (BOOL), `paid_at` (DATE), `note`, `created_at` | İkivalyutalı Kassa əməliyyatları. Hər reys üzrə qalıq borc və avanslar bu cədvəldən hesablanır. |

---

## 6. API Contract

Frontend və Backend arasında bütün REST endpointlərin, JSON sorğu/cavab sxemlərinin və xəta kodlarının tam müqaviləsi ayrıca **[API_CONTRACT.md](./API_CONTRACT.md)** sənədində rəsmiləşdirilmişdir.

---

## 7. İş Bölgüsü və 4 Həftəlik İcra Planı (Sprint Roadmap)

| Sprint / Həftə | Məhəmməd Qiyasov (Frontend) | Cəlil (Backend) | Həftənin Hədəfi |
| :--- | :--- | :--- | :--- |
| **Sprint 1 (1-ci Həftə)**<br>Bünövrə, Auth & Baza | • Vite + React + Tailwind quraşdırılması, sakit rəng palitrası<br>• Login, Register, "Təsdiq gözləyir" və Admin təsdiq ekranı<br>• 30 günlük sessiya üçün avtomatik Refresh Token interceptor<br>• Responsive layout (Mobil Alt Menyu + Desktop Sidebar)<br>• Baza (CRM): Sürücülər (`Şəxsi`/`Kənar`) və Yük Yiyələri (nömrəsiz) | • Node.js + PostgreSQL + Prisma sxeminin qurulması (v1.1)<br>• Auth: `/register` (`PENDING_APPROVAL`), `/login`, `/refresh` (30 gün), `/logout`<br>• Admin təsdiq endpointləri (`/admin/brokers/:id/status`)<br>• Multi-tenant təhlükəsizlik middleware (`broker_id` izolyasiyası)<br>• `/drivers`, `/clients` CRUD + Cloudflare R2 / Supabase Storage | Pilot təsdiqli giriş, 30 günlük sessiya və Sürücü/Müştəri bazası tam işləyir. |
| **Sprint 2 (2-ci Həftə)**<br>Reyslər, Sənəd & Zayavka | • Sürücü Sənəd Qalereyası (toplu seçim + brauzer sıxılması + 1-klik Web Share)<br>• Yeni Reys yaratma formu (canlı marja hesablanması)<br>• 10 saniyəlik PDF Zayavka şablonu və möhür əlavəsi<br>• Reys siyahısı, 1-klik status dəyişimi və CMR yükləmə düyməsi | • `/drivers/:id/documents` toplu yükləmə, Presigned URL və silmə<br>• `/trips` CRUD + status yeniləmə + `/zayavka-data`<br>• `/trips/:id/cmr` şəkil yükləmə və `cmr_status` avtomatik keçidi<br>• Şəxsi sürücü seçildikdə `track_schedule='NONE'` qaydası | Makler 10 saniyəyə PDF Zayavka çıxarır, sürücü sənədlərini paylaşır və CMR yükləyir. |
| **Sprint 3 (3-cü Həftə)**<br>Kassa, İzləmə & OTP | • İkivalyutalı Kassa (`USD $` & `AZN ₼` ayrı kartlar) və avanslar<br>• Panel (Dashboard) xülasə kartları<br>• İctimai Sürücü Səhifəsi (`/loc/:token`): GPS + "B Planı" (3 düymə)<br>• "Şifrəni unutdum" — 2 addımlı WhatsApp OTP sıfırlama ekranı | • `/payments` CRUD və `/finance/summary` (USD & AZN aqreqasiyası)<br>• `/loc/:token` GET/POST + Reverse Geocoding inteqrasiyası<br>• Cron Job + WhatsApp API (yalnız `EXTERNAL` sürücülərə sorğu)<br>• `/auth/forgot-password` və `/reset-password` (WhatsApp OTP + rate-limit) | Avtomatik WhatsApp məkan sistemi, OTP şifrə bərpası və Kassa tam işləyir. |
| **Sprint 4 (4-cü Həftə)**<br>Test, Cilalama & Pilot | • Real telefonlarda (Android/iOS) UI/UX, 30 günlük sessiya və Web Share testi<br>• Zəif internet simulyasiyasında `/loc/:token` "B Planı" testi<br>• Səhvlərin (loading/empty/error states) cilalanması<br>• Production Deploy (Vercel, HTTPS) | • API təhlükəsizlik testi (broker izolyasiyası, OTP brute-force, pending blok)<br>• Avtomatik DB Backup və loglama<br>• WhatsApp mesaj şablonlarının təsdiqi<br>• Production Deploy (HTTPS, Environment Secrets) | İlk 2–3 real maklerlə (Admin təsdiqli) 1 aylıq pulsuz pilot istifadəyə start verilir. |

---

## 8. Təhlükəsizlik Standartları və V2 İnkişaf Planı

### 8.1. Məcburi Təhlükəsizlik Tələbləri (MVP)

- **Məlumat İzolyasiyası və Pilot Qoruması:** Bütün API sorğularında JWT Access Token yoxlanılır və bütün DB sorğuları maklerin öz `broker_id`-si ilə məhdudlaşdırılır. Yalnız `status = 'ACTIVE'` olan hesablar API-dən istifadə edə bilər.
- **Təhlükəsiz 30 Günlük Sessiya:** Access Token qısamüddətli (30 dəq), Refresh Token isə 30 günlükdür və bazada hash-lənmiş saxlanır. Hər yenilənmədə köhnə Refresh Token etibarsız sayılır (Token Rotation).
- **OTP Rate-Limiting və Anti-Spam:** WhatsApp OTP kodları bazada düz mətn kimi yox, hash-lənmiş saxlanır; 5 dəqiqə sonra qüvvədən düşür. Eyni nömrəyə 15 dəqiqədə maksimum 3 OTP göndərilir və 5 səhv cəhddən sonra kod bloklanır.
- **Private Cloud Storage:** Sürücü pasportları və CMR şəkilləri heç vaxt açıq (public) linklə saxlanmır; yalnız 1 saatlıq müvəqqəti Presigned URL ilə təqdim edilir.
- **Məhdud Lokasiya Tokeni:** Sürücüyə göndərilən `/loc/:token` linki 48 saat sonra qüvvədən düşür və heç vaxt müştəri nömrəsini və ya daşıma qiymətini göstərmir.
- **Şifrələmə:** Şifrələr `bcrypt` / `argon2` ilə hash-lənir; bütün trafik SSL/TLS (HTTPS) üzərindən gedir.

### 8.2. Gələcək Versiya (V2 — Pilotdan Sonra)

- **Genişləndirilmiş Valyutalar:** Kassaya Rusiya Rublu (`RUB ₽`) və Türkiyə Lirəsi (`TRY ₺`) valyutalarının və avtomatik məzənnə konvertasiyasının əlavə edilməsi.
- **Oflayn SMS Ehtiyat Kanalı:** Rusiya magistralında 4G internet kəsildikdə sürücünün sadə SMS kodu (məs: `'3'`) göndərərək status yeniləməsi.
- **Tam Şifrəsiz WhatsApp Girişi:** İstəyə görə şifrəsiz — yalnız telefon nömrəsi + WhatsApp 6 rəqəmli OTP kodu ilə birbaşa giriş seçimi.
- **Korporativ Müştəri Portalı:** Maklerin istəyinə görə yük yiyəsinə 1 kliklə göndərilə bilən peşəkar sənəd və status izləmə səhifəsi.
- **AI OCR Sənəd Oxuma:** Sürücü pasportu və texpasportu yüklənəndə nömrə və seriyaların AI (OCR) vasitəsilə profilə avtomatik doldurulması.
