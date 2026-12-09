# LogiDesk — Project Agent Guidelines

## Authoritative Documentation
- **Technical Spec (v1.1):** `docs/TECHNICAL_SPEC.md`
- **API Contract (v1.1):** `docs/API_CONTRACT.md`
- **Figma Design System:** https://www.figma.com/design/fZdiXcdDTzjvje2BzjH1iD

## Frontend UI/UX & Design System Retrieval Rule
Before creating, restyling, or reviewing any UI in `frontend/`, always follow the `ui-ux-pro-max` hierarchical retrieval pattern:

1. Read `design-system/logidesk/MASTER.md` first (locked brand palette `#1B365D` / `#0F766E` / `#F8FAFC` / `#FFFFFF` / `#1E293B`, typography `Inter` + `JetBrains Mono`, density `8/10`, motion `2/10`, accessibility & anti-pattern rules).
2. Check for a matching page-specific override under `design-system/logidesk/pages/`:
   - `dashboard.md` — Operations Dashboard (`/dashboard`)
   - `tables-crm-finance.md` — Trips, CRM, Finance, Admin Brokers (`/trips`, `/crm`, `/finance`, `/admin/brokers`)
   - `zayavka.md` — 10-second Zayavka PDF generator (`/zayavka`)
   - `driver-location.md` — Public mobile driver GPS/Plan B screen (`/loc/:token`)
   - `auth.md` — Login, Register, Pending Approval, WhatsApp OTP (`/login`, `/register`, `/pending-approval`, `/forgot-password`)
3. If a page override exists, prioritize its rules over `MASTER.md`; otherwise follow `MASTER.md` strictly.
4. Machine-readable tokens live in `design-system/logidesk/tokens.json` and `design-system/logidesk/tokens.css` (kept 1:1 with `frontend/src/index.css` and `frontend/tailwind.config.js`).

## Non-Negotiable Product Constraints
- Never expose broker profit margin or client phone numbers in Zayavka PDFs or on `/loc/:token`.
- Never sum `USD ($)` and `AZN (₼)` together — display currencies separately with `.tabular` (`tabular-nums`).
- Never use emojis as UI icons; use `lucide-react` consistently.
- Run `npm --prefix frontend run build` (`tsc -b && vite build`) after frontend changes to verify zero TypeScript or bundle errors.
