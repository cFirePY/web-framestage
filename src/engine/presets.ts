import type { AspectRatioId, BackgroundPreset, StudioProject } from '../types/studio';

export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  {
    id: 'cfire-ember',
    name: 'cFire Ember',
    type: 'mesh',
    stops: ['#18121f', '#7c3aed', '#db2777', '#2e1065'],
    angle: 125,
  },
  {
    id: 'midnight-aurora',
    name: 'Midnight Aurora',
    type: 'mesh',
    stops: ['#0f172a', '#1d4ed8', '#7c3aed', '#0ea5e9'],
    angle: 135,
  },
  {
    id: 'soft-lavender',
    name: 'Soft Lavender',
    type: 'gradient',
    stops: ['#ede9fe', '#f5d0fe', '#e0e7ff'],
    angle: 130,
  },
  {
    id: 'obsidian',
    name: 'Obsidian',
    type: 'solid',
    stops: ['#121115'],
  },
  {
    id: 'sunset-coral',
    name: 'Sunset Coral',
    pro: true,
    type: 'mesh',
    stops: ['#4c1d95', '#db2777', '#f97316', '#facc15'],
    angle: 120,
  },
  {
    id: 'emerald-mist',
    name: 'Emerald Mist',
    pro: true,
    type: 'mesh',
    stops: ['#022c22', '#059669', '#0ea5e9', '#1e1b4b'],
    angle: 140,
  },
  {
    id: 'slate-studio',
    name: 'Slate Studio',
    pro: true,
    type: 'gradient',
    stops: ['#1e1b29', '#312e47', '#181622'],
    angle: 160,
  },
  {
    id: 'custom',
    name: 'Custom',
    pro: true,
    type: 'solid',
    stops: ['#7c3aed'],
  },
];

export const ASPECT_RATIOS: Record<
  AspectRatioId,
  { label: string; ratio: number; pro?: boolean; hint: string }
> = {
  '16:9': { label: '16:9', ratio: 16 / 9, hint: 'YouTube / X' },
  '4:3': { label: '4:3', ratio: 4 / 3, hint: 'Docs / Decks' },
  '1:1': { label: '1:1', ratio: 1, pro: true, hint: 'LinkedIn / Feed' },
  '9:16': { label: '9:16', ratio: 9 / 16, pro: true, hint: 'Reels / Shorts' },
};

export function getExportDimensions(
  aspectRatio: AspectRatioId,
  quality: '720p' | '1080p' | '4k'
): { width: number; height: number } {
  const shortSide = quality === '4k' ? 2160 : quality === '1080p' ? 1080 : 720;
  switch (aspectRatio) {
    case '16:9':
      return { width: Math.round((shortSide * 16) / 9), height: shortSide };
    case '4:3':
      return { width: Math.round((shortSide * 4) / 3), height: shortSide };
    case '1:1':
      return { width: shortSide, height: shortSide };
    case '9:16':
      return { width: shortSide, height: Math.round((shortSide * 16) / 9) };
  }
}

export function createDefaultProject(duration = 9): StudioProject {
  return {
    version: 1,
    title: 'Product Demo',
    trimStart: 0,
    trimEnd: duration,
    playbackRate: 1,
    style: {
      backgroundId: 'cfire-ember',
      customColor: '#7c3aed',
      padding: 64,
      borderRadius: 16,
      shadow: 65,
      chrome: 'macos-dark',
      browserUrl: 'app.yoursite.com/workspace',
      aspectRatio: '16:9',
      showCursorSpotlight: true,
    },
    zooms: [
      {
        id: 'z-1',
        start: 1.2,
        end: 4.1,
        scale: 1.85,
        focusX: 0.72,
        focusY: 0.34,
        showRing: true,
      },
      {
        id: 'z-2',
        start: 5.0,
        end: 7.8,
        scale: 1.75,
        focusX: 0.32,
        focusY: 0.68,
        showRing: true,
      },
    ],
    callouts: [
      {
        id: 'c-1',
        start: 0.4,
        end: 3.6,
        text: 'One-click live metrics, zero setup',
        position: 'bottom',
      },
      {
        id: 'c-2',
        start: 5.0,
        end: 8.2,
        text: 'Export crisp 60fps demos locally',
        position: 'bottom',
      },
    ],
  };
}
