import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Download,
  FolderOpen,
  Image as ImageIcon,
  Layers,
  Lock,
  Mic,
  Pause,
  Play,
  Plus,
  Save,
  Sparkles,
  Square,
  Trash2,
  Type,
  Upload,
  Video,
  ZoomIn,
} from 'lucide-react';
import type { CopyDict } from '../i18n/copy';
import type {
  AspectRatioId,
  CalloutItem,
  ExportQualityId,
  MediaSourceState,
  StudioProject,
  WindowChromeId,
  ZoomKeyframe,
} from '../types/studio';
import {
  ASPECT_RATIOS,
  BACKGROUND_PRESETS,
  createDefaultProject,
  getExportDimensions,
} from '../engine/presets';
import { DEMO_DURATION, DEMO_HEIGHT, DEMO_WIDTH, renderDemoFrame } from '../engine/demoSource';
import { renderCompositeFrame } from '../engine/compositor';
import { exportCompositeVideo, exportPosterPng, triggerBlobDownload } from '../engine/exporter';
import { startLocalScreenRecording, type ActiveRecordingHandle } from '../engine/recorder';

interface StudioWorkspaceProps {
  copy: CopyDict;
  isPro: boolean;
  onOpenPricing: () => void;
}

type InspectorTab = 'stage' | 'zooms' | 'captions' | 'export';

function fmtTime(sec: number): string {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const rem = (s % 60).toFixed(1).padStart(4, '0');
  return `${String(m).padStart(2, '0')}:${rem}`;
}

export function StudioWorkspace({ copy, isPro, onOpenPricing }: StudioWorkspaceProps) {
  const [source, setSource] = useState<MediaSourceState>({
    kind: 'demo',
    name: 'Interactive Demo',
    duration: DEMO_DURATION,
    width: DEMO_WIDTH,
    height: DEMO_HEIGHT,
  });

  const [project, setProject] = useState<StudioProject>(() => createDefaultProject(DEMO_DURATION));
  const [currentTime, setCurrentTime] = useState(1.6);
  const [isPlaying, setIsPlaying] = useState(false);
  const [tab, setTab] = useState<InspectorTab>('stage');
  const [selectedZoomId, setSelectedZoomId] = useState<string | null>('z-1');

  // Recorder state
  const [includeMic, setIncludeMic] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const recorderRef = useRef<ActiveRecordingHandle | null>(null);

  // Export state
  const [quality, setQuality] = useState<ExportQualityId>('720p');
  const [isExporting, setIsExporting] = useState(false);
  const [exportPct, setExportPct] = useState(0);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // DOM refs
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const demoOffscreenRef = useRef<HTMLCanvasElement | null>(null);
  const hiddenVideoRef = useRef<HTMLVideoElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const projectInputRef = useRef<HTMLInputElement | null>(null);

  // Keep latest state in refs for smooth RAF loop
  const projectRef = useRef(project);
  projectRef.current = project;
  const sourceRef = useRef(source);
  sourceRef.current = source;
  const timeRef = useRef(currentTime);
  timeRef.current = currentTime;
  const isProRef = useRef(isPro);
  isProRef.current = isPro;

  const drawFrameAt = useCallback((t: number) => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const proj = projectRef.current;
    const src = sourceRef.current;
    const dims = getExportDimensions(proj.style.aspectRatio, '720p');
    if (canvas.width !== dims.width || canvas.height !== dims.height) {
      canvas.width = dims.width;
      canvas.height = dims.height;
    }

    if (src.kind === 'video' && hiddenVideoRef.current && hiddenVideoRef.current.readyState >= 2) {
      renderCompositeFrame(ctx, {
        project: proj,
        timeSec: t,
        source: hiddenVideoRef.current,
        sourceWidth: hiddenVideoRef.current.videoWidth || src.width,
        sourceHeight: hiddenVideoRef.current.videoHeight || src.height,
        isPro: isProRef.current,
      });
    } else {
      if (!demoOffscreenRef.current) {
        demoOffscreenRef.current = document.createElement('canvas');
        demoOffscreenRef.current.width = DEMO_WIDTH;
        demoOffscreenRef.current.height = DEMO_HEIGHT;
      }
      const dCtx = demoOffscreenRef.current.getContext('2d');
      if (dCtx) {
        renderDemoFrame(dCtx, t);
        renderCompositeFrame(ctx, {
          project: proj,
          timeSec: t,
          source: demoOffscreenRef.current,
          sourceWidth: DEMO_WIDTH,
          sourceHeight: DEMO_HEIGHT,
          isPro: isProRef.current,
        });
      }
    }
  }, []);

  // Re-render whenever project, time, source, or license changes while paused
  useEffect(() => {
    drawFrameAt(currentTime);
  }, [project, currentTime, source, isPro, drawFrameAt]);

  // Playback loop
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTs = performance.now();

    if (source.kind === 'video' && hiddenVideoRef.current) {
      const v = hiddenVideoRef.current;
      v.playbackRate = project.playbackRate;
      if (v.currentTime < project.trimStart || v.currentTime >= project.trimEnd) {
        v.currentTime = project.trimStart;
      }
      void v.play();
    }

    const tick = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      const proj = projectRef.current;

      let nextT = timeRef.current + dt * proj.playbackRate;
      if (sourceRef.current.kind === 'video' && hiddenVideoRef.current) {
        nextT = hiddenVideoRef.current.currentTime;
        if (nextT >= proj.trimEnd) {
          hiddenVideoRef.current.currentTime = proj.trimStart;
          nextT = proj.trimStart;
        }
      } else {
        if (nextT >= proj.trimEnd) nextT = proj.trimStart;
      }

      timeRef.current = nextT;
      setCurrentTime(nextT);
      drawFrameAt(nextT);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (hiddenVideoRef.current && !hiddenVideoRef.current.paused) {
        hiddenVideoRef.current.pause();
      }
    };
  }, [isPlaying, source.kind, project.playbackRate, project.trimStart, project.trimEnd, drawFrameAt]);

  // Recording timer
  useEffect(() => {
    if (!isRecording) {
      setRecordSeconds(0);
      return;
    }
    const id = window.setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isRecording]);

  function seekTo(t: number) {
    const clamped = Math.max(0, Math.min(source.duration, t));
    setCurrentTime(clamped);
    if (source.kind === 'video' && hiddenVideoRef.current) {
      hiddenVideoRef.current.currentTime = clamped;
    }
    drawFrameAt(clamped);
  }

  async function handleToggleRecording() {
    setToast(null);
    if (isRecording && recorderRef.current) {
      const result = await recorderRef.current.stop();
      recorderRef.current = null;
      setIsRecording(false);
      loadVideoUrl(result.objectUrl, 'Screen Recording.webm', result.durationSec, result.width, result.height);
      return;
    }

    try {
      setIsPlaying(false);
      const handle = await startLocalScreenRecording(includeMic);
      recorderRef.current = handle;
      setIsRecording(true);
    } catch (err) {
      setToast({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Screen recording was canceled.',
      });
    }
  }

  function loadVideoUrl(
    objectUrl: string,
    name: string,
    fallbackDuration: number,
    width: number,
    height: number
  ) {
    setIsPlaying(false);
    setSource({
      kind: 'video',
      name,
      duration: fallbackDuration,
      width,
      height,
      objectUrl,
    });
    setProject((prev) => ({
      ...prev,
      title: name.replace(/\.[^.]+$/, ''),
      trimStart: 0,
      trimEnd: fallbackDuration,
      zooms: [],
      callouts: [],
    }));
    setSelectedZoomId(null);
    setCurrentTime(0);
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    loadVideoUrl(url, file.name, 10, 1280, 720);
    e.target.value = '';
  }

  function handleLoadDemo() {
    setIsPlaying(false);
    setSource({
      kind: 'demo',
      name: 'Interactive Demo',
      duration: DEMO_DURATION,
      width: DEMO_WIDTH,
      height: DEMO_HEIGHT,
    });
    const def = createDefaultProject(DEMO_DURATION);
    setProject(def);
    setSelectedZoomId(def.zooms[0]?.id ?? null);
    setCurrentTime(1.6);
  }

  function handleAddZoom() {
    const start = Math.max(project.trimStart, Math.min(source.duration - 1.5, currentTime));
    const end = Math.min(source.duration, start + 2.6);
    const id = `z-${Date.now()}`;
    const nextZoom: ZoomKeyframe = {
      id,
      start: Number(start.toFixed(2)),
      end: Number(end.toFixed(2)),
      scale: 1.8,
      focusX: 0.5,
      focusY: 0.5,
      showRing: true,
    };
    setProject((p) => ({ ...p, zooms: [...p.zooms, nextZoom] }));
    setSelectedZoomId(id);
    setTab('zooms');
  }

  function handleAddCallout() {
    const start = Math.max(project.trimStart, Math.min(source.duration - 1.5, currentTime));
    const end = Math.min(source.duration, start + 3.0);
    const item: CalloutItem = {
      id: `c-${Date.now()}`,
      start: Number(start.toFixed(2)),
      end: Number(end.toFixed(2)),
      text: 'Highlight key workflow step',
      position: 'bottom',
    };
    setProject((p) => ({ ...p, callouts: [...p.callouts, item] }));
    setTab('captions');
  }

  function handleCanvasClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const fx = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
    const fy = Math.max(0.05, Math.min(0.95, (e.clientY - rect.top) / rect.height));

    if (selectedZoomId && project.zooms.some((z) => z.id === selectedZoomId)) {
      setProject((p) => ({
        ...p,
        zooms: p.zooms.map((z) =>
          z.id === selectedZoomId
            ? { ...z, focusX: Number(fx.toFixed(3)), focusY: Number(fy.toFixed(3)) }
            : z
        ),
      }));
    } else {
      const start = Math.max(0, Math.min(source.duration - 1.2, currentTime));
      const id = `z-${Date.now()}`;
      setProject((p) => ({
        ...p,
        zooms: [
          ...p.zooms,
          {
            id,
            start: Number(start.toFixed(2)),
            end: Number(Math.min(source.duration, start + 2.5).toFixed(2)),
            scale: 1.85,
            focusX: Number(fx.toFixed(3)),
            focusY: Number(fy.toFixed(3)),
            showRing: true,
          },
        ],
      }));
      setSelectedZoomId(id);
      setTab('zooms');
    }
  }

  function handleScrub(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    seekTo(ratio * source.duration);
  }

  async function handleExportVideo() {
    if ((quality === '1080p' || quality === '4k') && !isPro) {
      onOpenPricing();
      return;
    }
    setToast(null);
    setIsPlaying(false);
    setIsExporting(true);
    setExportPct(2);
    try {
      const result = await exportCompositeVideo({
        project,
        mode: source.kind === 'video' ? 'video' : 'demo',
        videoEl: hiddenVideoRef.current,
        quality,
        isPro,
        onProgress: setExportPct,
      });
      triggerBlobDownload(result.blob, result.filename);
      setToast({ kind: 'ok', text: `${copy.studio.exportedOk} (${result.filename})` });
    } catch (err) {
      setToast({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Export failed in this browser.',
      });
    } finally {
      setIsExporting(false);
    }
  }

  function handleExportPng() {
    if (!previewCanvasRef.current) return;
    exportPosterPng(previewCanvasRef.current, project.title);
    setToast({ kind: 'ok', text: 'PNG frame downloaded.' });
  }

  function handleSaveProject() {
    if (!isPro) {
      onOpenPricing();
      return;
    }
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    triggerBlobDownload(blob, `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'demo'}.fstage`);
  }

  function handleLoadProjectFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    void file.text().then((txt) => {
      try {
        const parsed = JSON.parse(txt) as StudioProject;
        if (parsed.version === 1 && parsed.style) {
          setProject(parsed);
          setToast({ kind: 'ok', text: `Loaded ${file.name}` });
        }
      } catch {
        setToast({ kind: 'err', text: 'Invalid .fstage project file.' });
      }
    });
    e.target.value = '';
  }

  const canRecordScreen =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);

  const playheadPct = (currentTime / Math.max(0.1, source.duration)) * 100;
  const trimStartPct = (project.trimStart / Math.max(0.1, source.duration)) * 100;
  const trimEndPct = (project.trimEnd / Math.max(0.1, source.duration)) * 100;

  return (
    <div>
      {/* Hidden video element for user-recorded or imported clips */}
      <video
        ref={hiddenVideoRef}
        src={source.kind === 'video' ? source.objectUrl : undefined}
        playsInline
        muted
        preload="auto"
        style={{ display: 'none' }}
        onLoadedMetadata={(ev) => {
          const v = ev.currentTarget;
          const dur = Number.isFinite(v.duration) && v.duration > 0.2 ? v.duration : source.duration;
          setSource((s) => ({
            ...s,
            duration: dur,
            width: v.videoWidth || s.width,
            height: v.videoHeight || s.height,
          }));
          setProject((p) => ({ ...p, trimEnd: dur }));
          v.currentTime = 0.01;
        }}
        onLoadedData={() => drawFrameAt(0.01)}
        onSeeked={() => drawFrameAt(timeRef.current)}
      />

      <input
        ref={videoInputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime,video/*"
        style={{ display: 'none' }}
        onChange={handleImportFile}
      />
      <input
        ref={projectInputRef}
        type="file"
        accept=".fstage,application/json"
        style={{ display: 'none' }}
        onChange={handleLoadProjectFile}
      />

      {/* Compact Action Hero Banner */}
      <section className="hero-banner">
        <div className="hero-copy">
          <span className="badge-pill">
            <Sparkles size={12} />
            {copy.hero.badge}
          </span>
          <h1 className="hero-title">{copy.hero.title}</h1>
          <p className="hero-sub">
            {canRecordScreen ? copy.hero.subtitle : copy.hero.mobileImportHint}
          </p>
        </div>

        <div className="hero-actions">
          {canRecordScreen && (
            <>
              <button
                type="button"
                className={`btn ${isRecording ? 'btn-danger' : 'btn-primary'}`}
                onClick={handleToggleRecording}
              >
                {isRecording ? <Square size={15} /> : <Video size={15} />}
                {isRecording
                  ? `${copy.hero.stopRecordBtn} (${fmtTime(recordSeconds)})`
                  : copy.hero.recordBtn}
              </button>

              <label className="mic-toggle" title={copy.hero.micLabel}>
                <input
                  type="checkbox"
                  checked={includeMic}
                  onChange={(e) => setIncludeMic(e.target.checked)}
                  disabled={isRecording}
                />
                <Mic size={13} />
                <span>{copy.hero.micLabel}</span>
              </label>
            </>
          )}

          <button
            type="button"
            className={`btn ${canRecordScreen ? '' : 'btn-primary'}`}
            onClick={() => videoInputRef.current?.click()}
            disabled={isRecording}
          >
            <Upload size={15} />
            {copy.hero.importBtn}
          </button>

          <button
            type="button"
            className="btn"
            onClick={handleLoadDemo}
            disabled={isRecording}
          >
            <Sparkles size={15} />
            {copy.hero.demoBtn}
          </button>
        </div>
      </section>

      {toast && (
        <div
          className={toast.kind === 'ok' ? 'status-toast' : 'error-toast'}
          style={{ marginBottom: 14 }}
        >
          {toast.text}
        </div>
      )}

      {/* Main Studio Workspace */}
      <div className="studio-grid">
        {/* Left: Live Stage + Timeline */}
        <section className="stage-panel">
          <div className="canvas-viewport">
            <canvas
              ref={previewCanvasRef}
              className="stage-canvas"
              onClick={handleCanvasClick}
            />
          </div>

          <div className="canvas-hint">
            <span>{copy.studio.clickCanvasHint}</span>
            <span className="mono" style={{ fontSize: 11.5 }}>
              {source.name} · {project.style.aspectRatio}
            </span>
          </div>

          {/* Timeline Controls */}
          <div className="timeline-box">
            <div className="transport-row">
              <div className="transport-left">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setIsPlaying((p) => !p)}
                >
                  {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                  {isPlaying ? copy.studio.pause : copy.studio.play}
                </button>
                <span className="timecode mono">
                  {fmtTime(currentTime)} / {fmtTime(source.duration)}
                </span>
                <select
                  aria-label={copy.studio.speed}
                  className="btn btn-sm mono"
                  value={project.playbackRate}
                  onChange={(e) =>
                    setProject((p) => ({ ...p, playbackRate: Number(e.target.value) }))
                  }
                >
                  {[0.75, 1, 1.25, 1.5, 2].map((rate) => (
                    <option key={rate} value={rate}>
                      {rate}x
                    </option>
                  ))}
                </select>
              </div>

              <div className="transport-right">
                <button type="button" className="btn btn-sm" onClick={handleAddZoom}>
                  <ZoomIn size={14} />
                  {copy.studio.addZoom}
                </button>
                <button type="button" className="btn btn-sm" onClick={handleAddCallout}>
                  <Type size={14} />
                  {copy.studio.addCallout}
                </button>
                <button type="button" className="btn btn-sm" onClick={handleExportPng}>
                  <Camera size={14} />
                  {copy.studio.exportPng}
                </button>
              </div>
            </div>

            {/* Interactive Track */}
            <div className="scrubber-wrap">
              <div className="scrubber-track" onClick={handleScrub}>
                {/* Trimmed out regions */}
                <div
                  className="scrubber-trim-mask"
                  style={{ left: 0, width: `${trimStartPct}%` }}
                />
                <div
                  className="scrubber-trim-mask"
                  style={{ left: `${trimEndPct}%`, right: 0 }}
                />

                {/* Zoom Keyframes */}
                {project.zooms.map((z) => {
                  const left = (z.start / Math.max(0.1, source.duration)) * 100;
                  const width = Math.max(
                    2,
                    ((z.end - z.start) / Math.max(0.1, source.duration)) * 100
                  );
                  return (
                    <div
                      key={z.id}
                      className={`scrubber-zoom-block ${selectedZoomId === z.id ? 'selected' : ''}`}
                      style={{ left: `${left}%`, width: `${width}%` }}
                      title={`Zoom ${z.scale}x (${fmtTime(z.start)}–${fmtTime(z.end)})`}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        setSelectedZoomId(z.id);
                        setTab('zooms');
                        seekTo(z.start + 0.45);
                      }}
                    />
                  );
                })}

                {/* Callout Blocks */}
                {project.callouts.map((c) => {
                  const left = (c.start / Math.max(0.1, source.duration)) * 100;
                  const width = Math.max(
                    2,
                    ((c.end - c.start) / Math.max(0.1, source.duration)) * 100
                  );
                  return (
                    <div
                      key={c.id}
                      className="scrubber-callout-block"
                      style={{ left: `${left}%`, width: `${width}%` }}
                      title={c.text}
                    />
                  );
                })}

                {/* Playhead */}
                <div className="scrubber-playhead" style={{ left: `${playheadPct}%` }} />
              </div>
            </div>
          </div>
        </section>

        {/* Right: 4-Tab Studio Inspector */}
        <aside className="inspector-panel">
          <div className="inspector-tabs">
            {(
              [
                ['stage', Layers, copy.studio.tabs.stage],
                ['zooms', ZoomIn, copy.studio.tabs.zooms],
                ['captions', Type, copy.studio.tabs.captions],
                ['export', Download, copy.studio.tabs.export],
              ] as const
            ).map(([id, Icon, label]) => (
              <button
                key={id}
                type="button"
                className={`inspector-tab ${tab === id ? 'active' : ''}`}
                onClick={() => setTab(id)}
              >
                <Icon size={13} />
                {label}
              </button>
            ))}
          </div>

          <div className="inspector-body">
            {tab === 'stage' && (
              <>
                {/* Background Swatches */}
                <div className="field-group">
                  <div className="field-label">
                    <span>{copy.studio.background}</span>
                  </div>
                  <div className="swatch-grid">
                    {BACKGROUND_PRESETS.map((bg) => {
                      const locked = Boolean(bg.pro && !isPro);
                      const bgCss =
                        bg.id === 'custom'
                          ? project.style.customColor
                          : bg.stops.length > 1
                            ? `linear-gradient(135deg, ${bg.stops.join(', ')})`
                            : bg.stops[0];
                      return (
                        <button
                          key={bg.id}
                          type="button"
                          className={`swatch-btn ${project.style.backgroundId === bg.id ? 'active' : ''}`}
                          style={{ background: bgCss }}
                          title={bg.name}
                          onClick={() => {
                            if (locked) {
                              onOpenPricing();
                              return;
                            }
                            setProject((p) => ({
                              ...p,
                              style: { ...p.style, backgroundId: bg.id },
                            }));
                          }}
                        >
                          {locked && <span className="pro-chip">PRO</span>}
                        </button>
                      );
                    })}
                  </div>
                  {project.style.backgroundId === 'custom' && isPro && (
                    <input
                      type="color"
                      value={project.style.customColor}
                      onChange={(e) =>
                        setProject((p) => ({
                          ...p,
                          style: { ...p.style, customColor: e.target.value },
                        }))
                      }
                      style={{ width: '100%', height: 34, borderRadius: 8, border: 0 }}
                    />
                  )}
                </div>

                {/* Aspect Ratio */}
                <div className="field-group">
                  <div className="field-label">
                    <span>{copy.studio.aspectRatio}</span>
                  </div>
                  <div className="ratio-grid">
                    {(Object.keys(ASPECT_RATIOS) as AspectRatioId[]).map((id) => {
                      const cfg = ASPECT_RATIOS[id];
                      const locked = Boolean(cfg.pro && !isPro);
                      return (
                        <button
                          key={id}
                          type="button"
                          className={`option-card ${project.style.aspectRatio === id ? 'active' : ''}`}
                          onClick={() => {
                            if (locked) {
                              onOpenPricing();
                              return;
                            }
                            setProject((p) => ({
                              ...p,
                              style: { ...p.style, aspectRatio: id },
                            }));
                          }}
                        >
                          <strong className="mono" style={{ fontSize: 13 }}>
                            {cfg.label}
                          </strong>
                          <small>{cfg.hint}</small>
                          {locked && <span className="pro-chip">PRO</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Window Chrome */}
                <div className="field-group">
                  <div className="field-label">
                    <span>{copy.studio.windowFrame}</span>
                  </div>
                  <div className="ratio-grid">
                    {(
                      [
                        ['macos-dark', 'macOS Dark'],
                        ['macos-light', 'macOS Light'],
                        ['browser', 'Browser Bar'],
                        ['none', 'Frameless'],
                      ] as Array<[WindowChromeId, string]>
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        className={`option-card ${project.style.chrome === id ? 'active' : ''}`}
                        onClick={() =>
                          setProject((p) => ({ ...p, style: { ...p.style, chrome: id } }))
                        }
                      >
                        <strong style={{ fontSize: 12.5 }}>{label}</strong>
                      </button>
                    ))}
                  </div>
                  {project.style.chrome === 'browser' && (
                    <input
                      type="text"
                      className="text-input mono"
                      value={project.style.browserUrl}
                      onChange={(e) =>
                        setProject((p) => ({
                          ...p,
                          style: { ...p.style, browserUrl: e.target.value },
                        }))
                      }
                      placeholder="app.yoursite.com"
                    />
                  )}
                </div>

                {/* Sliders */}
                <div className="field-group">
                  <div className="field-label">
                    <span>{copy.studio.padding}</span>
                    <span className="mono">{project.style.padding}px</span>
                  </div>
                  <input
                    type="range"
                    className="range-input"
                    min={0}
                    max={120}
                    value={project.style.padding}
                    onChange={(e) =>
                      setProject((p) => ({
                        ...p,
                        style: { ...p.style, padding: Number(e.target.value) },
                      }))
                    }
                  />
                </div>

                <div className="field-group">
                  <div className="field-label">
                    <span>{copy.studio.roundness}</span>
                    <span className="mono">{project.style.borderRadius}px</span>
                  </div>
                  <input
                    type="range"
                    className="range-input"
                    min={0}
                    max={32}
                    value={project.style.borderRadius}
                    onChange={(e) =>
                      setProject((p) => ({
                        ...p,
                        style: { ...p.style, borderRadius: Number(e.target.value) },
                      }))
                    }
                  />
                </div>

                <div className="field-group">
                  <div className="field-label">
                    <span>{copy.studio.shadow}</span>
                    <span className="mono">{project.style.shadow}%</span>
                  </div>
                  <input
                    type="range"
                    className="range-input"
                    min={0}
                    max={100}
                    value={project.style.shadow}
                    onChange={(e) =>
                      setProject((p) => ({
                        ...p,
                        style: { ...p.style, shadow: Number(e.target.value) },
                      }))
                    }
                  />
                </div>

                <label className="item-row" style={{ fontSize: 12.5, cursor: 'pointer' }}>
                  <span>{copy.studio.spotlight}</span>
                  <input
                    type="checkbox"
                    checked={project.style.showCursorSpotlight}
                    onChange={(e) =>
                      setProject((p) => ({
                        ...p,
                        style: { ...p.style, showCursorSpotlight: e.target.checked },
                      }))
                    }
                  />
                </label>
              </>
            )}

            {tab === 'zooms' && (
              <>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleAddZoom}>
                  <Plus size={14} />
                  {copy.studio.addZoom}
                </button>

                {project.zooms.length === 0 && (
                  <p className="hero-sub">{copy.studio.zoomListEmpty}</p>
                )}

                {project.zooms.map((z, idx) => (
                  <div
                    key={z.id}
                    className={`item-card ${selectedZoomId === z.id ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedZoomId(z.id);
                      seekTo(z.start + 0.45);
                    }}
                  >
                    <div className="item-row">
                      <strong className="mono" style={{ fontSize: 12.5 }}>
                        Zoom #{idx + 1} · {z.scale.toFixed(2)}x
                      </strong>
                      <button
                        type="button"
                        className="btn icon-btn"
                        aria-label="Delete zoom"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          setProject((p) => ({
                            ...p,
                            zooms: p.zooms.filter((item) => item.id !== z.id),
                          }));
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>

                    <div className="item-row">
                      <label style={{ flex: 1, fontSize: 11, color: 'var(--muted)' }}>
                        Start (s)
                        <input
                          type="number"
                          step="0.1"
                          min={0}
                          max={source.duration}
                          className="text-input mono"
                          value={z.start}
                          onChange={(e) =>
                            setProject((p) => ({
                              ...p,
                              zooms: p.zooms.map((it) =>
                                it.id === z.id ? { ...it, start: Number(e.target.value) } : it
                              ),
                            }))
                          }
                        />
                      </label>
                      <label style={{ flex: 1, fontSize: 11, color: 'var(--muted)' }}>
                        End (s)
                        <input
                          type="number"
                          step="0.1"
                          min={0}
                          max={source.duration}
                          className="text-input mono"
                          value={z.end}
                          onChange={(e) =>
                            setProject((p) => ({
                              ...p,
                              zooms: p.zooms.map((it) =>
                                it.id === z.id ? { ...it, end: Number(e.target.value) } : it
                              ),
                            }))
                          }
                        />
                      </label>
                    </div>

                    <div className="field-group">
                      <div className="field-label">
                        <span>Scale</span>
                        <span className="mono">{z.scale.toFixed(2)}x</span>
                      </div>
                      <input
                        type="range"
                        className="range-input"
                        min={1.2}
                        max={3.0}
                        step={0.05}
                        value={z.scale}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            zooms: p.zooms.map((it) =>
                              it.id === z.id ? { ...it, scale: Number(e.target.value) } : it
                            ),
                          }))
                        }
                      />
                    </div>

                    <div className="mono" style={{ fontSize: 11, color: 'var(--muted)' }}>
                      Focus: X {Math.round(z.focusX * 100)}% · Y {Math.round(z.focusY * 100)}%
                    </div>
                  </div>
                ))}
              </>
            )}

            {tab === 'captions' && (
              <>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleAddCallout}>
                  <Plus size={14} />
                  {copy.studio.addCallout}
                </button>

                {project.callouts.length === 0 && (
                  <p className="hero-sub">{copy.studio.calloutListEmpty}</p>
                )}

                {project.callouts.map((c) => (
                  <div key={c.id} className="item-card">
                    <div className="item-row">
                      <input
                        type="text"
                        className="text-input"
                        value={c.text}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            callouts: p.callouts.map((it) =>
                              it.id === c.id ? { ...it, text: e.target.value } : it
                            ),
                          }))
                        }
                      />
                      <button
                        type="button"
                        className="btn icon-btn"
                        aria-label="Delete caption"
                        onClick={() =>
                          setProject((p) => ({
                            ...p,
                            callouts: p.callouts.filter((it) => it.id !== c.id),
                          }))
                        }
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <div className="item-row">
                      <input
                        type="number"
                        step="0.1"
                        className="text-input mono"
                        value={c.start}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            callouts: p.callouts.map((it) =>
                              it.id === c.id ? { ...it, start: Number(e.target.value) } : it
                            ),
                          }))
                        }
                      />
                      <input
                        type="number"
                        step="0.1"
                        className="text-input mono"
                        value={c.end}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            callouts: p.callouts.map((it) =>
                              it.id === c.id ? { ...it, end: Number(e.target.value) } : it
                            ),
                          }))
                        }
                      />
                      <select
                        className="btn btn-sm"
                        value={c.position}
                        onChange={(e) =>
                          setProject((p) => ({
                            ...p,
                            callouts: p.callouts.map((it) =>
                              it.id === c.id
                                ? { ...it, position: e.target.value as 'top' | 'bottom' }
                                : it
                            ),
                          }))
                        }
                      >
                        <option value="bottom">Bottom</option>
                        <option value="top">Top</option>
                      </select>
                    </div>
                  </div>
                ))}
              </>
            )}

            {tab === 'export' && (
              <>
                <div className="field-group">
                  <div className="field-label">
                    <span>Project title</span>
                  </div>
                  <input
                    type="text"
                    className="text-input"
                    value={project.title}
                    onChange={(e) => setProject((p) => ({ ...p, title: e.target.value }))}
                  />
                </div>

                <div className="field-group">
                  <div className="field-label">
                    <span>{copy.studio.trimRange}</span>
                    <span className="mono">
                      {fmtTime(project.trimStart)} – {fmtTime(project.trimEnd)}
                    </span>
                  </div>
                  <input
                    type="range"
                    className="range-input"
                    min={0}
                    max={Math.max(0.5, project.trimEnd - 0.5)}
                    step={0.1}
                    value={project.trimStart}
                    onChange={(e) =>
                      setProject((p) => ({ ...p, trimStart: Number(e.target.value) }))
                    }
                  />
                  <input
                    type="range"
                    className="range-input"
                    min={Math.min(source.duration, project.trimStart + 0.5)}
                    max={source.duration}
                    step={0.1}
                    value={project.trimEnd}
                    onChange={(e) =>
                      setProject((p) => ({ ...p, trimEnd: Number(e.target.value) }))
                    }
                  />
                </div>

                <div className="field-group">
                  <div className="field-label">
                    <span>{copy.studio.quality}</span>
                  </div>
                  <div className="ratio-grid">
                    {(
                      [
                        ['720p', '720p HD', false],
                        ['1080p', '1080p Full HD', true],
                        ['4k', '4K Ultra HD', true],
                      ] as Array<[ExportQualityId, string, boolean]>
                    ).map(([id, label, proOnly]) => {
                      const locked = proOnly && !isPro;
                      return (
                        <button
                          key={id}
                          type="button"
                          className={`option-card ${quality === id ? 'active' : ''}`}
                          onClick={() => {
                            if (locked) {
                              onOpenPricing();
                              return;
                            }
                            setQuality(id);
                          }}
                        >
                          <strong className="mono" style={{ fontSize: 12.5 }}>
                            {label}
                          </strong>
                          {locked && <span className="pro-chip">PRO</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {!isPro && (
                  <p className="footer-note" style={{ display: 'flex', gap: 6 }}>
                    <Lock size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{copy.studio.proLockedHint}</span>
                  </p>
                )}

                {isExporting && (
                  <div className="field-group">
                    <div className="field-label">
                      <span>{copy.studio.exporting}</span>
                      <span className="mono">{exportPct}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${exportPct}%` }} />
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleExportVideo}
                  disabled={isExporting}
                >
                  <Download size={15} />
                  {copy.studio.exportVideo} ({quality})
                </button>

                <button type="button" className="btn" onClick={handleExportPng}>
                  <ImageIcon size={15} />
                  {copy.studio.exportPng}
                </button>

                <div className="item-row">
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ flex: 1 }}
                    onClick={handleSaveProject}
                  >
                    <Save size={13} />
                    {copy.studio.saveProject}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => projectInputRef.current?.click()}
                  >
                    <FolderOpen size={13} />
                    {copy.studio.loadProject}
                  </button>
                </div>

                {toast && (
                  <div className={toast.kind === 'ok' ? 'status-toast' : 'error-toast'}>
                    {toast.text}
                  </div>
                )}
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
