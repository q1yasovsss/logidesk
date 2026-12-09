# Design System Master File — LogiDesk

> **LOGIC:** When building or updating any page in `frontend/`, first check `design-system/logidesk/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file for that surface.
> If not, strictly follow the rules below.

---

**Project:** LogiDesk — Makler Əməliyyat və Maliyyə İdarəetmə Sistemi (v1.1 MVP)
**Generated:** 2026-12-09 (via `ui-ux-pro-max` — Precision Dispatch v2 redesign, synced with `frontend/src/index.css` & `frontend/tailwind.config.js`)
**Figma Source of Truth:** https://www.figma.com/design/fZdiXcdDTzjvje2BzjH1iD
**Category:** B2B Logistics Operations & Dual-Currency Financial ERP (`USD $` / `AZN ₼`)
**Tech Stack:** React 18 + Vite 6 + TypeScript + Tailwind CSS v3.4 + TanStack Query v5 + Lucide React + jsPDF
**Token Files:** `tokens.json` (W3C DTCG JSON) and `tokens.css` (CSS custom properties synced with `frontend/src/index.css`)
**Design Dials:** Variance `2/10` (Centered / Minimal) | Motion `2/10` (Subtle) | Density `8/10` (Dense / Dashboard)

---

## Global Rules

### Color Palette (Locked Brand + Figma Synced)

All colors below are synced 1:1 with `frontend/src/index.css`, `frontend/tailwind.config.js`, `docs/TECHNICAL_SPEC.md`, and Figma `Color` variables. **Never introduce unapproved raw hex colors or generic AI gradients.**

| Role | Name | Hex | CSS Variable | Tailwind Token | Contrast / Usage |
|------|------|-----|--------------|----------------|------------------|
| Navigation Rail | Deep Obsidian-Navy | `#0F172A` | `--color-rail-bg` | `rail` | Collapsible desktop sidebar (`216px` / `68px`), Auth brand column, segmented active pills |
| Primary | Deep Navy | `#1B365D` | `--color-brand-navy` | `brand-navy` | 12.0:1 vs `#FFFFFF` (AAA). Primary CTA (`Yeni reys`, `Daxil ol`), active mobile tab |
| Primary Hover | Deep Navy Hover | `#132847` | `--color-brand-navy-hover` | `brand-navy-hover` | Primary button hover state |
| Primary Soft | Navy Tint | `#EEF2F7` | `--color-brand-navy-soft` | `brand-navy-soft` | Subtle link hover / USD currency badge |
| Accent | Deep Teal | `#0F766E` | `--color-brand-teal` | `brand-teal` | 5.5:1 vs `#FFFFFF` (AA). High-signal positive/document actions (`Aktiv et`, Zayavka PDF, live GPS) |
| Accent Hover | Deep Teal Hover | `#0B5D57` | `--color-brand-teal-hover` | `brand-teal-hover` | Accent button hover state |
| Accent Soft | Teal Tint | `#ECFDF5` | `--color-brand-teal-soft` | `brand-teal-soft` | Teal badge background, AZN badge tint |
| Background (Canvas) | Calm Neutral Slate | `#F5F6F8` | `--color-bg-canvas` | `canvas` | Global app canvas |
| Surface (Card) | Pure White | `#FFFFFF` | `--color-bg-surface` | `surface` | Cards, tables, modals, A4 document stage |
| Border | Hairline Gray | `#E5E7EB` | `--color-border-default` | `border` | Crisp 1px card, table, and divider borders |
| Text Primary | Charcoal Ink | `#111827` | `--color-text-primary` | `ink` | 17.7:1 on `#FFFFFF` (AAA). Primary body, headings, figures |
| Text Secondary | Slate Secondary | `#4B5563` | `--color-text-secondary` | `ink-secondary` | 7.6:1 on `#FFFFFF` (AAA). Subtitles, labels |
| Text Muted | Slate Muted | `#6B7280` | `--color-text-muted` | `ink-muted` | 4.8:1 on `#FFFFFF` (AA). Table headers, section kickers, timestamps |
| Status Success | Deep Emerald | `#047857` | `--color-status-success` | `status-success` | CMR received, paid balance, positive net margin (`bg: #ECFDF5`, `border: #A7F3D0`) |
| Status Warning | Deep Amber | `#B45309` | `--color-status-warning` | `status-warning` | Pending CMR, `PENDING_APPROVAL`, GPS offline (`bg: #FFFBEB`, `border: #FDE68A`) |
| Status Danger | Deep Crimson | `#B91C1C` | `--color-status-danger` | `status-danger` | Overdue payment, driver problem alert, destructive hover (`bg: #FEF2F2`, `border: #FECACA`) |

**Mode Policy:** Light Mode only by default. Do **not** enable dark mode by default — brokers inspect invoices, plates, and dual-currency figures in bright offices and daylight mobile environments.

---

### Typography

- **Primary UI Font:** `Inter` (`font-sans`, weights `400`, `500`, `600`, `700`; OpenType features `'cv02', 'cv03', 'cv04', 'cv11'`)
- **Monospace Font:** `JetBrains Mono` (`font-mono` with `ui-monospace, SFMono-Regular, Consolas, monospace` fallback) — used strictly for license plates (`90-AA-123`), trip codes (`LD-2026-0041`), version tags, and technical IDs
- **Numeric Discipline:** Apply `.tabular` (`font-variant-numeric: tabular-nums`) on **all** monetary figures (`USD $`, `AZN ₼`), KPI values, dates, weights, and table numbers so columns align vertically.
- **Google Fonts:**
  ```html
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet" />
  ```

| Role | Class / Style | Size / Weight / Tracking | Usage |
|------|---------------|--------------------------|-------|
| Page Title | `.page-title` | `22px` / `600` / `-0.02em` | Top heading of every route |
| Page Subtitle | `.page-subtitle` | `13px` / `400` / `leading-relaxed` | Single-line context under page title |
| Section Kicker | `.section-kicker` | `11px` / `600` / `uppercase` / `0.06em` | Sidebar groups, card eyebrows |
| KPI Figure | `.tabular` | `28px` / `700` / `tabular-nums` | Dashboard & Kassa headline metrics |
| Table Header | `.table-th` | `11px` / `600` / `uppercase` / `0.04em` | Sticky/framed table column headers |
| Body / Table Cell | `.table-td` | `13px` / `400` (`500` for key names) | Standard operational rows & forms |
| Plate / Code Tag | `.plate-tag` | `11px` / `600` / `font-mono tabular-nums` | Truck/trailer plates, trip codes |

---

### Spacing, Radii & Elevation

*Density: 8/10 — Dense / Dashboard (8–32px operational rhythm)*

| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | `2px` | Hairline offsets, tight icon nudges |
| `--space-sm` | `4px` | Badge internal padding, label-to-input tight gaps |
| `--space-md` | `8px` | Inline button icon gap, compact control spacing |
| `--space-lg` | `12px` | Toolbar padding, compact cell horizontal padding |
| `--space-xl` | `16px` | Standard panel padding, form field spacing, card grid gap |
| `--space-2xl` | `24px` | Major page section spacing, modal body padding |
| `--space-3xl` | `32px` | Desktop container outer margin / auth split padding |

| Radius / Shadow Token | Value | Usage |
|-----------------------|-------|-------|
| `--radius-sm` | `4px` | `.plate-tag`, micro badges |
| `--radius-md` | `6px` | Buttons, inputs, dropdowns (`rounded-md`) |
| `--radius-lg` | `8px` | `.panel`, cards, modals, table frames (`rounded-lg`) |
| `--shadow-panel` | `0 1px 2px rgba(15, 23, 42, 0.04)` | Crisp hairline depth on `.panel` surfaces |
| `--shadow-primary` | `0 1px 2px rgba(27, 54, 93, 0.18)` | Subtle elevation on `.btn-primary` |
| `--shadow-modal` | `0 12px 32px rgba(15, 23, 42, 0.14)` | Modals, slide-over drawers (`TripDetailDrawer`) |

---

## Brand Mark (3/4 Perspective TIR Emblem)

- **Component:** `frontend/src/components/ui/BrandLogo.tsx` (also exported as `frontend/public/favicon.svg`)
- **Concept (`design` skill — Dynamic Logistics Mark):** Free-standing (unboxed) 3/4 front-perspective European articulated TIR semi-truck (`viewBox="0 0 184 112"`): receding high-cube semi-trailer with lower Teal speed stripe, aerodynamic roof fairing, wrap-around panoramic windshield, trapezoidal Euro-TIR front grille with headlights, 4 perspective-foreshortened wheels, and a sweeping forward motion road arrow underneath.
- **Variants:**
  - `variant="dark"` (on `#0F172A` sidebar/auth rail): crisp `#F8FAFC` linework, `#0F172A` body fills, `#2DD4BF` Teal panoramic glass, headlights, trailer stripe, and forward road arrow.
  - `variant="light"` (on light headers & `/loc/:token`): crisp `#1B365D` Deep Navy linework & glass, `#FFFFFF` body fills, `#0F766E` Deep Teal trailer stripe, headlights, and forward road arrow.
- **Wordmark:** `LogiDesk` in `Inter` SemiBold (`tracking-[-0.025em]`), hidden cleanly when desktop rail is collapsed (`compact={true}`).

---

## Component Specs (Synced with `frontend/src/index.css`)

1. **Panels (`.panel`)**: `rounded-lg border border-border bg-surface shadow-[0_1px_2px_rgba(15,23,42,0.04)]`. Avoid heavy drop shadows or glassmorphism.
2. **Buttons (`.btn-primary`, `.btn-accent`, `.btn-secondary`, `.btn-danger`)**:
   - Standard desktop height: `40px` (`h-[40px]`), `rounded-md`, `whitespace-nowrap shrink-0`, `text-[13px] font-medium`.
   - Mobile interactive touch targets: minimum **`44px`** (`min-h-[44px]`), and **`56px`** on `/loc/:token` driver page.
   - Always include visible focus ring (`focus:outline-none focus:ring-2 focus:ring-brand-navy/25`), subtle active feedback (`active:translate-y-[0.5px]`), and clear disabled styling (`disabled:opacity-55 disabled:cursor-not-allowed`).
3. **Inputs & Labels (`.input-field`, `.label-field`)**:
   - **Never use placeholder as the only label** — every control must have a visible `<label>` above it.
   - Preserve all user input on validation or API error — never reset the form on failed submit.
   - Validate on blur only after non-empty entry (or on submit for required fields); avoid premature errors on first keystroke.
   - On failed form submit with multiple errors, display a focusable error summary (`role="alert" tabindex="-1"`) at the top of the form linking to invalid fields while keeping inline errors.
4. **Status Badges & Chips**:
   - Never rely on color alone — always pair color with plain Azerbaijani text (and optional semantic Lucide icon).
   - Plain language rule (from `TECHNICAL_SPEC.md` §2.2): avoid cryptic abbreviations. Example: *"Sürücüdən möhürlü təhvil sənədi (CMR) gözlənilir"* and *"Təhvil sənədi (CMR) alındı"*.
   - Compact labels stay single-line (`whitespace-nowrap`); wrap collections with `flex flex-wrap gap-2`, never clip in a fixed-height overflow container.
   - Live count updates use atomic status regions (`role="status" aria-atomic="true"`) with full context rather than bare numbers.
5. **Tables (`.table-wrap`, `.table-toolbar`, `.table-th`, `.table-td`)**:
   - **NEVER use `table-fixed` with tight percentage widths on status or action columns** — it causes buttons to overflow leftward onto adjacent status pills at split-screen widths (`1024px–1200px`).
   - Always use natural table sizing with `w-[1%] whitespace-nowrap` on status/action columns and `hidden xl:table-cell` for secondary metadata columns (folded neatly beneath primary cells on `< xl`), ensuring **zero overlap and zero horizontal scrollbar** across `1024px` and `1440px`.
   - Embed search, filters, active filter count badge, and `"Filtrləri sıfırla"` inside `.table-toolbar` at the top of the `.panel`.
   - Row destructive actions use `.btn-ghost-danger` (calm outline at rest, danger tint on hover/focus) to avoid visual noise.
6. **Icons (`lucide-react`)**:
   - Use **one** icon family (`lucide-react`) across the entire app — never use raw emojis as UI icons.
   - Decorative icons beside visible text must have `aria-hidden="true"`.
   - Icon-only buttons must have an explicit Azerbaijani `aria-label` (e.g., `aria-label="Bağla"`, `aria-label="Sil"`).

---

## Style & Motion Guidelines

- **Style:** Minimalism & Swiss Style — high-clarity grid alignment, crisp `1px` borders, restrained color usage, zero visual noise.
- **Motion (Dial 2/10 — Subtle):**
  - Restrict motion to functional micro-feedback: `150–200ms` color/border/opacity transitions on buttons, tabs, drawers, and modals.
  - Respect `prefers-reduced-motion: reduce` (disable non-essential transitions and render final state immediately).
  - Never animate `width`, `height`, or layout-shifting hover scales (`scale()`).
- **Focus Visibility (WCAG 2.2 AA):**
  - Sticky headers (`56px`) and fixed mobile bottom tab bar (`58px`) must never obscure focused elements (`scroll-padding-top` / `scroll-padding-bottom` + proper bottom padding `pb-20` on mobile views).

---

## Anti-Patterns (Do NOT Use)

- ❌ **Dark mode default** — breaks daytime legibility for field dispatch & A4 PDF preview.
- ❌ **Purple/pink AI gradients, glassmorphism, or decorative illustrations** — undermines B2B financial trust.
- ❌ **Emojis as UI icons** — always use `lucide-react` SVG icons.
- ❌ **Exposing broker margins or client phone numbers** on any shared document (Zayavka PDF) or public route (`/loc/:token`).
- ❌ **Mixing USD and AZN into a single summed total** — always display `USD ($)` and `AZN (₼)` in separate labeled currency blocks.
- ❌ **Placeholder-only inputs or clearing form values on failed submit.**
- ❌ **Hover-only tooltips for truncated critical data** (plate numbers, route names, amounts) — ensure keyboard/touch access.
- ❌ **Layout-shifting hovers, missing `cursor-pointer`, or removed focus outlines.**

---

## Pre-Delivery Checklist

Before marking any LogiDesk UI change complete, verify:

- [ ] Matches `MASTER.md` tokens (`#1B365D`, `#0F766E`, `#F8FAFC`, `#FFFFFF`, `#1E293B`) — no unapproved raw hex values
- [ ] Checked `design-system/logidesk/pages/<page>.md` for surface-specific overrides
- [ ] Single icon family (`lucide-react`), no emojis as icons, `aria-hidden="true"` on decorative icons, `aria-label` on icon-only buttons
- [ ] Monetary values, plates, and counts use `.tabular` (`tabular-nums`) and separate `USD` / `AZN` display
- [ ] Visible `<label>` on every input; form preserves input on failed submit
- [ ] Contrast verified (`>= 4.5:1` body text, `>= 3:1` UI borders/large text)
- [ ] Keyboard focus rings visible and not hidden behind sticky header or mobile bottom tab bar
- [ ] Touch targets `>= 44px` on mobile (`>= 56px` on `/loc/:token`)
- [ ] Transitions `150–200ms` max and `prefers-reduced-motion` respected
- [ ] Responsive verified at `390px` (mobile), `768px`, `1024px`, and `1440px` (desktop) with `0px` unintended horizontal scroll
- [ ] `npm run build` (`tsc -b && vite build`) passes with zero errors
