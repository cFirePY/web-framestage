# CLAUDE.md · FrameStage (`cFirePY/web-framestage`)

## Current Status (2026-12-31)
- **v1 MVP built and verified** by Antigravity.
- 100% client-side Vite + React + TypeScript studio (zero backend, zero Cloudflare KV writes, zero Cron triggers).
- Features implemented:
  - Local screen recording (`getDisplayMedia` + optional mic) and `.mp4`/`.webm`/`.mov` import.
  - Instant procedural 9-second interactive demo (`src/engine/demoSource.ts`) so visitors and Dodo reviewers can test every control immediately.
  - HTML5 Canvas 2D compositor (`src/engine/compositor.ts`) with quintic-eased zoom keyframes, focus spotlight ring, 8 backgrounds, macOS/browser frames, aspect ratios (`16:9`, `4:3`, `1:1`, `9:16`), animated callout captions, and Free-tier watermark (removed in Pro).
  - Local WebM/MP4 exporter + PNG poster snapshot + `.fstage` JSON save/load.
  - EN / ES / PT localization, dark/light theme, Pricing page, Privacy / Terms / 14-Day Refund pages, and `cfire-licenses` activation modal (`FSTA-` prefix).
  - Automated Dodo Payments compliance checker (`npm run check:compliance`).

## Update 2027-01-01 (Claude) · ready to charge, checkout still off
- **Checkout moved to the cFire shop.** "Get Pro" opens `cfireinnovations.shop/checkout/?app=framestage&plan=…` (domain already approved by Dodo,
  thank-you page with the key, "Recover my key"). `pdt_` IDs no longer live in this repo. `checkout.enabled` in `src/config/store.ts` is the switch.
- **License activation fixed** (`src/engine/license.ts`): it called `/validate`, which does not exist, so no key could ever activate. Now uses
  `/license/activate`, `/license/validate` (daily, so refunds and ended subscriptions turn Pro off; 14 days offline grace) and `/license/deactivate`.
- **Recording fixed** (`src/engine/recorder.ts`): with tab audio + mic, the browser kept only the first track and the mic was lost. Both are mixed now.
- Pages have their own addresses: `/pricing`, `/privacy`, `/terms`, `/refunds` (Dodo reviews them). `?activate=1` opens the license window.
- "Más elegido" / "Mais escolhido" became "Mejor precio" / "Melhor valor": there are no sales yet to back the old label.

## Pending for Launch
Steps and order in `web-cfireinnovations-official/docs/DODO-FRAMESTAGE.md`:
1. Dodo: add `framestage.cfireinnovations.com` in Website approval and create the 3 products.
2. `worker-licenses`: paste the `pdt_` in `DODO_PRODUCTS`. 3. Shop: paste them in `store-config.js` and remove `listed: false`.
4. Here: `checkout.enabled: true`. 5. Real test purchase and refund.
6. Add `framestage` to `web-cfireinnovations-dashboard/public/central/state.json`.

Done: Cloudflare Pages (project `framestage`, every push to `main` publishes).

## Guardrails
- Always run `npm run check:compliance` before pushing any copy change (Dodo Payments keyword rules).
- Keep all fonts self-hosted (`@fontsource/*`) and respect `public/_headers` CSP.
- Never add KV writes or Cron triggers to the shared Cloudflare account.
- Keep prices equal to the shop's `public/assets/store-config.js` and to Dodo.
- Do not turn on `checkout.enabled` before steps 1–3: a purchase would be left without a key.
