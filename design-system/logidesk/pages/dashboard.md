# Page Override — Operations Dashboard (`/dashboard`)

> Overrides `design-system/logidesk/MASTER.md` for `frontend/src/pages/dashboard/DashboardPage.tsx`.

## Layout & Information Hierarchy

1. **Top KPI Strip (4 Clickable Summary Cards):**
   - Responsive grid: `grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4`.
   - Every KPI card is a **clickable navigation link** (with `cursor-pointer`, subtle border highlight on hover, visible keyboard focus ring) leading directly to its filtered destination (`/trips`, `/finance`, etc.).
   - Top accent hairline (`2px` semantic top border):
     - Active trips → `brand-navy` (`#1B365D`)
     - Monthly net margin / active financial health → `brand-teal` (`#0F766E`) or `status-success` (`#059669`)
     - Pending CMR → `status-warning` (`#D97706`)
     - Overdue receivables → `status-danger` (`#DC2626`)
   - Headline KPI values use `28px` bold `.tabular` (`tabular-nums`). Keep `USD ($)` and `AZN (₼)` strictly separated — never sum different currencies together.

2. **Two-Column Operational Split (Desktop `lg:grid-cols-12`):**
   - **Left (`lg:col-span-7` or `8`):** Live active trips feed with route (`Bakı → Moskva`), `.plate-tag`, latest GPS / Plan B timestamped status badge (e.g., `"10:14 — Voronej ətrafı (GPS)"`), and clear CMR indicator.
   - **Right (`lg:col-span-5` or `4`):** Urgent Action Queues stacked vertically:
     - **Vaxtı keçmiş alacaqlar** (`status-danger` accent, direct jump to Kassa)
     - **CMR gözləyən reyslər** (`status-warning` accent, quick CMR action)

3. **Empty, Loading & Mobile States:**
   - Provide calm skeleton/panel loading states that reserve vertical space (prevent CLS).
   - On `390px` mobile, stack the two columns cleanly with `pb-20` clearance above the `58px` fixed bottom tab bar and `0px` horizontal page overflow.
