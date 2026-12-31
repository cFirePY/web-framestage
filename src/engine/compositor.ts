import type { StudioProject, ZoomKeyframe } from '../types/studio';
import { BACKGROUND_PRESETS } from './presets';

export interface RenderOptions {
  project: StudioProject;
  timeSec: number;
  source: HTMLVideoElement | HTMLCanvasElement;
  sourceWidth: number;
  sourceHeight: number;
  isPro: boolean;
}

/** Smooth spring-like quintic ease for buttery camera transitions */
function easeInOutQuint(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 16 * c * c * c * c * c : 1 - Math.pow(-2 * c + 2, 5) / 2;
}

interface CameraState {
  scale: number;
  focusX: number;
  focusY: number;
  ringProgress: number; // 0..1 when entering a zoom with showRing
  activeZoom: ZoomKeyframe | null;
}

export function computeCameraState(zooms: ZoomKeyframe[], timeSec: number): CameraState {
  const transitionDur = 0.48;
  let scale = 1;
  let focusX = 0.5;
  let focusY = 0.5;
  let ringProgress = 0;
  let activeZoom: ZoomKeyframe | null = null;

  for (const z of zooms) {
    if (timeSec >= z.start && timeSec <= z.end) {
      const dur = Math.max(0.2, z.end - z.start);
      const trans = Math.min(transitionDur, dur * 0.35);
      let weight = 1;

      if (timeSec < z.start + trans) {
        weight = easeInOutQuint((timeSec - z.start) / trans);
      } else if (timeSec > z.end - trans) {
        weight = easeInOutQuint((z.end - timeSec) / trans);
      }

      const candidateScale = 1 + (z.scale - 1) * weight;
      if (candidateScale >= scale) {
        scale = candidateScale;
        focusX = 0.5 + (z.focusX - 0.5) * weight;
        focusY = 0.5 + (z.focusY - 0.5) * weight;
        activeZoom = z;

        if (z.showRing) {
          const sinceStart = timeSec - z.start;
          if (sinceStart >= 0 && sinceStart <= 0.75) {
            ringProgress = sinceStart / 0.75;
          }
        }
      }
    }
  }

  return { scale, focusX, focusY, ringProgress, activeZoom };
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  bgId: string,
  customColor: string
) {
  const preset = BACKGROUND_PRESETS.find((b) => b.id === bgId) ?? BACKGROUND_PRESETS[0];

  if (preset.id === 'custom') {
    ctx.fillStyle = customColor || '#7c3aed';
    ctx.fillRect(0, 0, w, h);
    return;
  }

  if (preset.type === 'solid') {
    ctx.fillStyle = preset.stops[0];
    ctx.fillRect(0, 0, w, h);
    return;
  }

  const angleRad = ((preset.angle ?? 135) * Math.PI) / 180;
  const dx = Math.cos(angleRad) * w * 0.5;
  const dy = Math.sin(angleRad) * h * 0.5;
  const grad = ctx.createLinearGradient(
    w * 0.5 - dx,
    h * 0.5 - dy,
    w * 0.5 + dx,
    h * 0.5 + dy
  );
  preset.stops.forEach((stop, i) => {
    grad.addColorStop(i / Math.max(1, preset.stops.length - 1), stop);
  });
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  if (preset.type === 'mesh' && preset.stops.length >= 3) {
    // Soft radial mesh blooms for studio depth
    const r1 = ctx.createRadialGradient(w * 0.18, h * 0.22, 0, w * 0.18, h * 0.22, w * 0.6);
    r1.addColorStop(0, `${preset.stops[1]}88`);
    r1.addColorStop(1, 'transparent');
    ctx.fillStyle = r1;
    ctx.fillRect(0, 0, w, h);

    const r2 = ctx.createRadialGradient(w * 0.84, h * 0.78, 0, w * 0.84, h * 0.78, w * 0.55);
    r2.addColorStop(0, `${preset.stops[2]}77`);
    r2.addColorStop(1, 'transparent');
    ctx.fillStyle = r2;
    ctx.fillRect(0, 0, w, h);
  }
}

export function renderCompositeFrame(
  ctx: CanvasRenderingContext2D,
  opts: RenderOptions
) {
  const { project, timeSec, source, sourceWidth, sourceHeight, isPro } = opts;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const scaleFactor = Math.min(w, h) / 720;

  ctx.save();
  ctx.clearRect(0, 0, w, h);

  // 1. Studio Background
  drawBackground(ctx, w, h, project.style.backgroundId, project.style.customColor);

  // 2. Compute Stage Rect (fit source + optional chrome inside padded canvas)
  const pad = project.style.padding * scaleFactor;
  const chromeHeight = project.style.chrome === 'none' ? 0 : Math.round(36 * scaleFactor);
  const availW = Math.max(80, w - pad * 2);
  const availH = Math.max(80, h - pad * 2 - chromeHeight);

  const srcAspect = sourceWidth / Math.max(1, sourceHeight);
  let vidW = availW;
  let vidH = vidW / srcAspect;
  if (vidH > availH) {
    vidH = availH;
    vidW = vidH * srcAspect;
  }

  const frameW = vidW;
  const frameH = vidH + chromeHeight;
  const frameX = (w - frameW) / 2;
  const frameY = (h - frameH) / 2;
  const radius = project.style.borderRadius * scaleFactor;

  // 3. Drop Shadow
  if (project.style.shadow > 0) {
    ctx.save();
    const sRatio = project.style.shadow / 100;
    ctx.shadowColor = `rgba(8, 6, 16, ${0.58 * sRatio})`;
    ctx.shadowBlur = 54 * sRatio * scaleFactor;
    ctx.shadowOffsetY = 24 * sRatio * scaleFactor;
    ctx.fillStyle = '#121115';
    ctx.beginPath();
    ctx.roundRect(frameX, frameY, frameW, frameH, radius);
    ctx.fill();
    ctx.restore();
  }

  // 4. Clip Frame Container
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(frameX, frameY, frameW, frameH, radius);
  ctx.clip();

  // 5. Window Chrome Bar
  if (chromeHeight > 0) {
    const isLight = project.style.chrome === 'macos-light';
    ctx.fillStyle = isLight ? '#f3f2f7' : '#1b1824';
    ctx.fillRect(frameX, frameY, frameW, chromeHeight);

    const dotY = frameY + chromeHeight / 2;
    const dotR = 5.2 * scaleFactor;
    const dotStartX = frameX + 18 * scaleFactor;
    const dotGap = 17 * scaleFactor;
    const dotColors = ['#ff5f57', '#febc2e', '#28c840'];
    dotColors.forEach((color, idx) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(dotStartX + idx * dotGap, dotY, dotR, 0, Math.PI * 2);
      ctx.fill();
    });

    if (project.style.chrome === 'browser') {
      const pillW = Math.min(frameW * 0.48, 320 * scaleFactor);
      const pillH = 22 * scaleFactor;
      const pillX = frameX + (frameW - pillW) / 2;
      const pillY = frameY + (chromeHeight - pillH) / 2;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 6 * scaleFactor);
      ctx.fill();

      ctx.fillStyle = 'rgba(232, 230, 236, 0.72)';
      ctx.font = `500 ${Math.round(11 * scaleFactor)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        project.style.browserUrl || 'app.example.com',
        frameX + frameW / 2,
        dotY + 0.5
      );
      ctx.textAlign = 'start';
      ctx.textBaseline = 'alphabetic';
    }
  }

  // 6. Video Region with Smooth Zoom & Pan Camera
  const vidX = frameX;
  const vidY = frameY + chromeHeight;
  const cam = computeCameraState(project.zooms, timeSec);

  ctx.save();
  ctx.beginPath();
  ctx.rect(vidX, vidY, vidW, vidH);
  ctx.clip();

  // Compute clamped source crop rectangle for crisp zoom
  const cropW = sourceWidth / cam.scale;
  const cropH = sourceHeight / cam.scale;
  const rawSx = cam.focusX * sourceWidth - cropW / 2;
  const rawSy = cam.focusY * sourceHeight - cropH / 2;
  const sx = Math.max(0, Math.min(sourceWidth - cropW, rawSx));
  const sy = Math.max(0, Math.min(sourceHeight - cropH, rawSy));

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, sx, sy, cropW, cropH, vidX, vidY, vidW, vidH);

  // Focus spotlight ring on zoom entry
  if (project.style.showCursorSpotlight && cam.ringProgress > 0 && cam.ringProgress < 1 && cam.activeZoom) {
    const targetInCropX = (cam.activeZoom.focusX * sourceWidth - sx) / cropW;
    const targetInCropY = (cam.activeZoom.focusY * sourceHeight - sy) / cropH;
    const rx = vidX + targetInCropX * vidW;
    const ry = vidY + targetInCropY * vidH;
    const r = (12 + cam.ringProgress * 42) * scaleFactor;
    const alpha = (1 - cam.ringProgress) * 0.85;

    ctx.strokeStyle = `rgba(219, 39, 119, ${alpha})`;
    ctx.lineWidth = 3.2 * scaleFactor;
    ctx.beginPath();
    ctx.arc(rx, ry, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = `rgba(124, 58, 237, ${alpha * 0.22})`;
    ctx.beginPath();
    ctx.arc(rx, ry, r * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore(); // end video clip
  ctx.restore(); // end frame clip

  // Subtle glass edge border around frame
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = Math.max(1, 1.25 * scaleFactor);
  ctx.beginPath();
  ctx.roundRect(frameX, frameY, frameW, frameH, radius);
  ctx.stroke();

  // 7. Animated Callout Captions
  for (const c of project.callouts) {
    if (timeSec >= c.start && timeSec <= c.end && c.text.trim()) {
      const fade = 0.25;
      let alpha = 1;
      if (timeSec < c.start + fade) alpha = (timeSec - c.start) / fade;
      else if (timeSec > c.end - fade) alpha = (c.end - timeSec) / fade;
      alpha = Math.max(0, Math.min(1, alpha));

      ctx.save();
      ctx.globalAlpha = alpha;
      const fontSize = Math.round(18 * scaleFactor);
      ctx.font = `600 ${fontSize}px Poppins, system-ui, sans-serif`;
      const metrics = ctx.measureText(c.text);
      const pillPadX = 22 * scaleFactor;
      const pillW = Math.min(w - 40 * scaleFactor, metrics.width + pillPadX * 2);
      const pillH = 44 * scaleFactor;
      const pillX = (w - pillW) / 2;
      const pillY =
        c.position === 'top'
          ? 24 * scaleFactor
          : h - pillH - 24 * scaleFactor;

      ctx.fillStyle = 'rgba(20, 17, 29, 0.88)';
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 999);
      ctx.fill();

      const borderGrad = ctx.createLinearGradient(pillX, pillY, pillX + pillW, pillY);
      borderGrad.addColorStop(0, 'rgba(124, 58, 237, 0.85)');
      borderGrad.addColorStop(1, 'rgba(219, 39, 119, 0.85)');
      ctx.strokeStyle = borderGrad;
      ctx.lineWidth = 1.5 * scaleFactor;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.text, w / 2, pillY + pillH / 2 + 1, pillW - pillPadX);
      ctx.restore();
    }
  }

  // 8. Subtle Free-tier corner watermark (removed automatically in Pro)
  if (!isPro) {
    ctx.save();
    const wmFont = Math.round(12 * scaleFactor);
    ctx.font = `600 ${wmFont}px Poppins, system-ui, sans-serif`;
    const label = 'FrameStage';
    const tw = ctx.measureText(label).width;
    const bw = tw + 24 * scaleFactor;
    const bh = 26 * scaleFactor;
    const bx = w - bw - 16 * scaleFactor;
    const by = h - bh - 14 * scaleFactor;

    ctx.fillStyle = 'rgba(18, 17, 21, 0.62)';
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 8 * scaleFactor);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + bw / 2, by + bh / 2 + 0.5);
    ctx.restore();
  }

  ctx.restore();
}
