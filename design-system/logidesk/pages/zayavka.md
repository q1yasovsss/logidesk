# Page Override — 10-Second Zayavka PDF Generator (`/zayavka`)

> Overrides `design-system/logidesk/MASTER.md` for `frontend/src/pages/zayavka/ZayavkaPage.tsx` and `frontend/src/components/zayavka/ZayavkaPreviewSheet.tsx`.

## Split-Pane Document Stage

- **Single-Row Top Action Bar:** Keep language switcher (`AZ | RU`), template selector, stamp/signature toggle, and primary **`PDF endir`** (`.btn-accent` `#0F766E`) + WhatsApp share action neatly aligned in one toolbar row (wrapping gracefully on small screens).
- **Left Pane (Form Controls):** Fast auto-fill when selecting a driver or trip (`10-second flow`). Every field keeps a visible `.label-field`, preserves values on error, and uses `.tabular` for weights, dates, and freight rates.
- **Right Pane (A4 Document Stage):**
  - Frame the live `ZayavkaPreviewSheet` inside a dedicated neutral slate preview canvas (`bg-slate-200/70` or `bg-slate-100` with subtle border) so the crisp white `#FFFFFF` A4 paper boundary stands out unmistakably.
  - Keep A4 aspect ratio intact without squishing text or breaking signature/stamp placement.

## Privacy & Document Integrity (Non-Negotiable)

- **Zero Broker Margin Leakage:** Never display broker profit margin, internal notes, or client/driver price spreads on the generated Zayavka preview or exported PDF (`jsPDF`).
- Both `AZ` and `RU` templates must render crisp Azerbaijani (`ə, ı, ö, ü, ğ, ş, ç`) and Cyrillic characters cleanly in both HTML preview and PDF output.
