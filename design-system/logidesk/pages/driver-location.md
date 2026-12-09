# Page Override — Public Driver Location Screen (`/loc/:token`)

> Overrides `design-system/logidesk/MASTER.md` for `frontend/src/pages/public/DriverLocationPage.tsx`.

## Field-First Mobile Ergonomics (Outdoor Highway Conditions)

This route is opened by external TIR drivers directly from a WhatsApp link — often on shaky roads, bright sunlight, low 3G/4G signal, or blocked GPS zones. **Simplicity and oversized clarity beat desktop density here.**

1. **Zero Auth / Single-Column Mobile Viewport:**
   - Narrow centered container (`max-w-md mx-auto px-4 py-6`), light canvas (`#F8FAFC`), pure white `.panel` cards (`#FFFFFF`).
   - Show only `BrandLogo`, `trip_code` (`.tabular font-mono`), route (`origin → destination`), and driver greeting.
2. **Oversized Touch Targets (Minimum `56px` Height):**
   - Primary action: full-width **`min-h-[56px]`** high-contrast button (`bg-brand-navy` `#1B365D`, white text, Lucide `Navigation` icon — **no raw emojis**): `"Məkanı Avtomatik Göndər"`.
   - **Plan B Fallback Buttons (Always reachable, triggered immediately if GPS is denied or times out after 8s):**
     - Three full-width `min-h-[56px]` high-contrast status buttons with generous spacing (`gap-3`, `>= 12px` separation to prevent mis-taps):
       - **`Gömrükdəyəm`**
       - **`Yoldayam`**
       - **`Boşaltmadayam`**
     - Secondary guarded alert action (`status-danger` styled): **`Problem / Gecikmə var`** (reveals optional note textarea without clearing prior text).
3. **Resilient Feedback States:**
   - Clear loading spinner with Azerbaijani text while acquiring GPS (`timeout: 8000ms`).
   - Unmistakable confirmation screen (`status-success` check + Baku timestamp) after submission so the driver knows they can close the tab.
   - Graceful expired/invalid token card (`status-danger` title + calm Azerbaijani explanation).

## Strict Privacy Boundary

- **NEVER** render client phone number, freight price (`client_price` / `driver_price`), or broker margin anywhere on `/loc/:token`.
