# Page Override — Operational Tables, CRM, Finance & Admin (`/trips`, `/crm`, `/finance`, `/admin/brokers`)

> Overrides `design-system/logidesk/MASTER.md` for `TripsPage.tsx`, `CrmPage.tsx`, `FinancePage.tsx`, `AdminBrokersPage.tsx`, `TripCreateModal.tsx`, `TripDetailDrawer.tsx`, and `DriverGalleryModal.tsx`.

## Unified Table & Toolbar Pattern

- Every data table lives inside `.table-wrap` with an integrated `.table-toolbar` header directly above the table (no detached floating filter cards).
- `.table-toolbar` contains:
  - Search input (`.input-field`) with visible/accessible label
  - Compact filter dropdowns or segmented tabs (e.g. `Şəxsi` / `Kənar` drivers, trip status, CMR status)
  - Active filter count badge (`role="status" aria-atomic="true"`) and a one-click **`"Filtrləri sıfırla"`** button whenever any filter is active.
- Keep compact badges (`StatusBadge`, `.plate-tag`, `OWN`/`EXTERNAL`) single-line with `whitespace-nowrap`; wrap badge groups with `flex flex-wrap gap-1.5` instead of clipping them.
- Preserve `0px` column clipping at `1440px` desktop and render responsive mobile cards (or clean `overflow-x-auto` table container without body overflow) at `390px`.

## Dual-Currency Finance (`/finance`)

- **Strict Currency Separation:** Always display `USD ($)` and `AZN (₼)` in separate summary cards with top accent borders (`brand-navy` / `brand-teal`), showing Receivables (Alacaqlar), Payables (Verəcəklər), Advances (Avanslar), and Net Margin (Xalis Marja) independently.
- All monetary columns must be right-aligned (or consistently left-aligned per table spec) with `.tabular` (`tabular-nums`).
- Overdue receivables (`payment_due_date < today`) are highlighted with `status-danger` badge + plain Azerbaijani wording, never color alone.

## CRM & Driver Document Gallery (`/crm`, `DriverGalleryModal.tsx`)

- **Client Privacy:** Client phone number is explicitly optional (`NULLABLE`) — never mark client phone as required in UI validation.
- **Category-Free Bulk Upload:** Driver documents upload in a single uncategorized gallery (no `doc_type` dropdown), showing automatic client-side compression feedback (`browser-image-compression`) and 1-click Web Share / Download.
- Give thumbnail wrappers explicit aspect ratios (`aspect-[4/3]` or fixed dimensions) to prevent layout shift (CLS).

## Trip Detail Drawer & Creation (`TripDetailDrawer.tsx`, `TripCreateModal.tsx`)

- When `driver_type === 'OWN'`, automatically set `track_schedule = 'NONE'` and explain clearly why automatic WhatsApp tracking is disabled for own fleet vehicles.
- Show live margin preview (`client_price - driver_price`) only when both prices share the same currency (`USD` or `AZN`).
- Retain all entered fields if submission fails; never call form reset on error.
