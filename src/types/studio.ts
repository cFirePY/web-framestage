export type AspectRatioId = '16:9' | '9:16' | '1:1' | '4:3';
export type WindowChromeId = 'none' | 'macos-dark' | 'macos-light' | 'browser';
export type ExportQualityId = '720p' | '1080p' | '4k';
export type Lang = 'en' | 'es' | 'pt';
export type AppView = 'studio' | 'pricing' | 'privacy' | 'terms' | 'refunds';

export interface ZoomKeyframe {
  id: string;
  /** Start time in seconds */
  start: number;
  /** End time in seconds */
  end: number;
  /** Zoom factor (1.2 to 3.0) */
  scale: number;
  /** Normalized focal point X (0..1) inside the source frame */
  focusX: number;
  /** Normalized focal point Y (0..1) inside the source frame */
  focusY: number;
  /** Show subtle animated focus ring on zoom entry */
  showRing: boolean;
}

export interface CalloutItem {
  id: string;
  start: number;
  end: number;
  text: string;
  position: 'bottom' | 'top';
}

export interface BackgroundPreset {
  id: string;
  name: string;
  pro?: boolean;
  type: 'gradient' | 'mesh' | 'solid';
  stops: string[];
  angle?: number;
}

export interface StudioStyle {
  backgroundId: string;
  customColor: string;
  padding: number; // 0..120 (logical px at 1080p)
  borderRadius: number; // 0..32
  shadow: number; // 0..100
  chrome: WindowChromeId;
  browserUrl: string;
  aspectRatio: AspectRatioId;
  showCursorSpotlight: boolean;
}

export interface StudioProject {
  version: 1;
  title: string;
  trimStart: number;
  trimEnd: number;
  playbackRate: number;
  style: StudioStyle;
  zooms: ZoomKeyframe[];
  callouts: CalloutItem[];
}

export interface MediaSourceState {
  kind: 'empty' | 'demo' | 'video';
  name: string;
  duration: number;
  width: number;
  height: number;
  objectUrl?: string;
}

export interface LicenseState {
  active: boolean;
  key: string | null;
  plan: string | null;
  checkedAt: string | null;
}
