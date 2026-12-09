# Page Override — Authentication, Pending Approval & WhatsApp OTP (`/login`, `/register`, `/pending-approval`, `/forgot-password`)

> Overrides `design-system/logidesk/MASTER.md` for `AuthLayout.tsx`, `LoginPage.tsx`, `RegisterPage.tsx`, `PendingApprovalPage.tsx`, and `ForgotPasswordPage.tsx`.

## Split Architectural Layout

- **Desktop (`lg:`):** Two-column architectural split — left brand panel in solid Deep Navy (`#1B365D`) showcasing `BrandLogo`, LogiDesk value proposition, and trust cues (no flashy animations or stock bloat); right panel on soft `#F8FAFC` / `#FFFFFF` with a clean focused form (`max-w-md`).
- **Mobile (`390px`):** Compact single-column stack with brand header above the form card and `0px` horizontal scroll.

## Form & Security UX Rules

- **Phone Masking:** `+994` Azerbaijan phone input with visible `<label>`, clear formatting hint, and `inputMode="tel"`.
- **30-Day Session ("Məni yadda saxla"):** Checked by default per `docs/TECHNICAL_SPEC.md` §2.2, using native checkbox semantics with `>= 44px` clickable label hit area on mobile.
- **Preserved Input & Inline Validation:** Never clear phone/name inputs after a failed submit or invalid OTP attempt (only passwords/OTP codes may be cleared when appropriate). Show inline field errors + focusable `role="alert"` error banner.
- **Calm Waiting Screen (`/pending-approval`):** Reassuring `status-warning` / `brand-navy-soft` status card explaining that pilot accounts require Admin approval before WhatsApp/API access activates.
- **2-Step WhatsApp OTP Reset (`/forgot-password`):** Clear step indicator (Step 1: phone number → Step 2: 6-digit WhatsApp OTP + new password), 5-minute validity notice, rate-limit feedback, and accessible password visibility toggle with `aria-label`.
