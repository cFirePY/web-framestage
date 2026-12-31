import type { ExportQualityId, StudioProject } from '../types/studio';
import { renderCompositeFrame } from './compositor';
import { DEMO_HEIGHT, DEMO_WIDTH, renderDemoFrame } from './demoSource';
import { getExportDimensions } from './presets';

export interface ExportVideoParams {
  project: StudioProject;
  mode: 'demo' | 'video';
  videoEl: HTMLVideoElement | null;
  quality: ExportQualityId;
  isPro: boolean;
  onProgress: (pct: number) => void;
}

function pickSupportedMime(): { mimeType: string; ext: 'mp4' | 'webm' } {
  const candidates: Array<{ mimeType: string; ext: 'mp4' | 'webm' }> = [
    { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
    { mimeType: 'video/mp4;codecs=avc1', ext: 'mp4' },
    { mimeType: 'video/webm;codecs=vp9,opus', ext: 'webm' },
    { mimeType: 'video/webm;codecs=vp9', ext: 'webm' },
    { mimeType: 'video/webm;codecs=vp8', ext: 'webm' },
    { mimeType: 'video/webm', ext: 'webm' },
  ];
  for (const c of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c.mimeType)) {
      return c;
    }
  }
  return { mimeType: 'video/webm', ext: 'webm' };
}

export async function exportCompositeVideo(
  params: ExportVideoParams
): Promise<{ blob: Blob; filename: string; ext: string }> {
  const { project, mode, videoEl, quality, isPro, onProgress } = params;
  const dims = getExportDimensions(project.style.aspectRatio, quality);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = dims.width;
  outCanvas.height = dims.height;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) throw new Error('Canvas 2D context unavailable');

  const demoCanvas = document.createElement('canvas');
  demoCanvas.width = DEMO_WIDTH;
  demoCanvas.height = DEMO_HEIGHT;
  const demoCtx = demoCanvas.getContext('2d');

  const { mimeType, ext } = pickSupportedMime();
  const stream = outCanvas.captureStream(30);

  // Attach source audio if exporting a real video with audio tracks
  if (mode === 'video' && videoEl) {
    try {
      const cap = (videoEl as HTMLVideoElement & { captureStream?: () => MediaStream }).captureStream?.();
      if (cap) {
        cap.getAudioTracks().forEach((track) => stream.addTrack(track));
      }
    } catch {
      // Ignore cross-origin or browser-unsupported audio capture
    }
  }

  const bitrate = quality === '4k' ? 16_000_000 : quality === '1080p' ? 8_000_000 : 4_500_000;
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: bitrate,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const trimStart = Math.max(0, project.trimStart);
  const trimEnd = Math.max(trimStart + 0.3, project.trimEnd);
  const totalSpan = trimEnd - trimStart;
  const rate = Math.max(0.5, Math.min(2.5, project.playbackRate || 1));

  return new Promise((resolve, reject) => {
    recorder.onerror = () => reject(new Error('Video encoding failed in browser MediaRecorder'));
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      const safeTitle = (project.title || 'framestage-demo')
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, '-')
        .replace(/^-|-$/g, '');
      resolve({
        blob,
        ext,
        filename: `${safeTitle || 'framestage-demo'}-${quality}.${ext}`,
      });
    };

    const startWall = performance.now();
    recorder.start(250);

    if (mode === 'video' && videoEl) {
      const wasPaused = videoEl.paused;
      const prevTime = videoEl.currentTime;
      const prevRate = videoEl.playbackRate;
      videoEl.muted = true;
      videoEl.playbackRate = rate;
      videoEl.currentTime = trimStart;

      const stepVideo = () => {
        const current = videoEl.currentTime;
        const pct = Math.min(100, Math.round(((current - trimStart) / totalSpan) * 100));
        onProgress(pct);

        renderCompositeFrame(outCtx, {
          project,
          timeSec: current,
          source: videoEl,
          sourceWidth: videoEl.videoWidth || 1280,
          sourceHeight: videoEl.videoHeight || 720,
          isPro,
        });

        if (current >= trimEnd - 0.04 || videoEl.ended) {
          videoEl.pause();
          videoEl.playbackRate = prevRate;
          videoEl.currentTime = prevTime;
          if (!wasPaused) void videoEl.play();
          onProgress(100);
          recorder.stop();
          return;
        }
        requestAnimationFrame(stepVideo);
      };

      void videoEl.play().then(() => {
        requestAnimationFrame(stepVideo);
      });
    } else {
      const stepDemo = () => {
        const elapsedSec = ((performance.now() - startWall) / 1000) * rate;
        const t = trimStart + elapsedSec;
        const pct = Math.min(100, Math.round((elapsedSec / totalSpan) * 100));
        onProgress(pct);

        if (demoCtx) {
          renderDemoFrame(demoCtx, Math.min(t, trimEnd));
          renderCompositeFrame(outCtx, {
            project,
            timeSec: Math.min(t, trimEnd),
            source: demoCanvas,
            sourceWidth: DEMO_WIDTH,
            sourceHeight: DEMO_HEIGHT,
            isPro,
          });
        }

        if (t >= trimEnd) {
          onProgress(100);
          recorder.stop();
          return;
        }
        requestAnimationFrame(stepDemo);
      };
      requestAnimationFrame(stepDemo);
    }
  });
}

export function exportPosterPng(
  canvas: HTMLCanvasElement,
  title: string
): void {
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  const safe = (title || 'framestage-poster').toLowerCase().replace(/[^a-z0-9-_]+/g, '-');
  a.href = url;
  a.download = `${safe || 'framestage'}-frame.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
