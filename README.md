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

## Publish Checklist

- **Hosting:** Cloudflare Pages project `framestage`; every push to `main` publishes.
- **Payments:** checkout runs on the cFire shop. Steps in `web-cfireinnovations-official/docs/DODO-FRAMESTAGE.md`; the last one is
  `checkout.enabled: true` in `src/config/store.ts`.
