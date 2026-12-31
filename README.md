# FrameStage · cFire Innovations

**FrameStage** is a 100% local, browser-based product demo studio by **cFire Innovations** (`cFirePY`). Record your screen or import any video clip, add smooth spring-eased zoom keyframes, studio backgrounds, macOS/browser window frames, and animated captions — then export straight from your computer with zero cloud uploads.

## Stack & Infrastructure (Cloudflare Free-Tier Friendly)

- **Frontend:** React 19 + TypeScript + Vite 6 + HTML5 Canvas 2D compositor + Web MediaRecorder
- **Fonts:** Self-hosted Poppins & JetBrains Mono (`@fontsource/*`, zero external font CDNs)
- **Hosting:** Static site on **Cloudflare Pages** (`npm run build` → `dist/`)
- **Cloudflare Quota Impact:** **0 KV writes**, **0 Cron triggers**, **0 D1**, **0 R2**
- **Payments & Licensing:** **Dodo Payments** (Merchant of Record) + unified `cfire-licenses` Worker (`FSTA-` keys)

## Local Development

```bash
npm install
npm run dev
```

## Verification

```bash
npm run typecheck
npm run check:compliance
npm run build
```

## Publish Checklist (v1)

1. **Cloudflare Pages:** Connect `cFirePY/web-framestage` (`main` branch) → Build command `npm run build` → Output directory `dist`. Point custom domain (e.g. `framestage.cfireinnovations.com`).
2. **Dodo Payments:** Create 3 live products:
   - `FrameStage Pro Monthly` (`$4.99/mo`)
   - `FrameStage Pro Yearly` (`$29/yr`)
   - `FrameStage Pro Lifetime` (`$49 once`)
3. **Wire Product IDs:**
   - Paste the 3 `pdt_...` IDs in `src/config/store.ts` and set `dodo.checkoutEnabled = true`.
   - Register the same 3 `pdt_...` IDs with prefix `FSTA-` in `worker-licenses/src/index.js` (`DODO_PRODUCTS`).
4. **Optional Store Catalog:** Add `framestage` to `web-cfireinnovations-official/public/assets/store-config.js` and run `tools/build-app-pages.js`.
