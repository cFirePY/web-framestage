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

- 2027-01-02: new app icon (viewfinder + cursor on yellow) in `public/favicon.svg`, `favicon.ico` and `apple-touch-icon.png`. Each cFire site now has its own icon; the flame is reserved for the parent brand. Do not edit the three files separately.

## Pending for Launch
1. Connect repo `cFirePY/web-framestage` to Cloudflare Pages (`npm run build` → `dist`).
2. Create the 3 Dodo Payments products (`$4.99/mo`, `$29/yr`, `$49 lifetime`), fill `dodoProductId` in `src/config/store.ts`, and set `checkoutEnabled: true`.
3. Add `FSTA-` products to `worker-licenses/src/index.js` (`DODO_PRODUCTS`).
4. Add `framestage` entry to `web-cfireinnovations-dashboard/public/central/state.json` once live.

## Guardrails
- Always run `npm run check:compliance` before pushing any copy change (Dodo Payments keyword rules).
- Keep all fonts self-hosted (`@fontsource/*`) and respect `public/_headers` CSP.
- Never add KV writes or Cron triggers to the shared Cloudflare account.
