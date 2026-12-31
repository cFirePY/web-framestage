/**
 * Deterministic 1280x720 procedural SaaS workspace demo clip (9 seconds).
 * Lets visitors and reviewers test zoom keyframes, frames, captions, and video export
 * instantaneously without needing to grant screen-recording permissions first.
 */

export const DEMO_DURATION = 9.0;
export const DEMO_WIDTH = 1280;
export const DEMO_HEIGHT = 720;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function easeInOut(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function renderDemoFrame(ctx: CanvasRenderingContext2D, timeSec: number) {
  const t = ((timeSec % DEMO_DURATION) + DEMO_DURATION) % DEMO_DURATION;
  const w = DEMO_WIDTH;
  const h = DEMO_HEIGHT;

  // Base app canvas
  ctx.fillStyle = '#121115';
  ctx.fillRect(0, 0, w, h);

  // Subtle top ambient glow
  const glow = ctx.createRadialGradient(w * 0.72, h * 0.2, 20, w * 0.72, h * 0.2, 520);
  glow.addColorStop(0, 'rgba(124, 58, 237, 0.22)');
  glow.addColorStop(0.5, 'rgba(219, 39, 119, 0.08)');
  glow.addColorStop(1, 'rgba(18, 17, 21, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Left Sidebar
  ctx.fillStyle = '#191720';
  ctx.fillRect(0, 0, 236, h);
  ctx.strokeStyle = '#2c2935';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(236.5, 0);
  ctx.lineTo(236.5, h);
  ctx.stroke();

  // Brand pill in sidebar
  const brandGrad = ctx.createLinearGradient(24, 24, 56, 56);
  brandGrad.addColorStop(0, '#7c3aed');
  brandGrad.addColorStop(1, '#db2777');
  ctx.fillStyle = brandGrad;
  roundRect(ctx, 24, 24, 34, 34, 9);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 16px Poppins, system-ui, sans-serif';
  ctx.fillText('PulseBoard', 70, 47);

  const navItems = ['Overview', 'Releases', 'Performance', 'Exports', 'Settings'];
  navItems.forEach((label, i) => {
    const y = 92 + i * 44;
    const active = i === 0 || (t > 4.6 && i === 2);
    if (active && ((i === 0 && t <= 4.6) || (i === 2 && t > 4.6))) {
      ctx.fillStyle = 'rgba(124, 58, 237, 0.18)';
      roundRect(ctx, 16, y, 204, 36, 9);
      ctx.fill();
      ctx.fillStyle = '#e8e6ec';
    } else {
      ctx.fillStyle = '#8b8599';
    }
    ctx.font = '500 14px Poppins, system-ui, sans-serif';
    ctx.fillText(label, 34, y + 23);
  });

  // Top Header
  ctx.fillStyle = '#e8e6ec';
  ctx.font = '700 24px Poppins, system-ui, sans-serif';
  ctx.fillText('Release Workspace', 274, 52);

  ctx.fillStyle = '#8b8599';
  ctx.font = '400 13px Poppins, system-ui, sans-serif';
  ctx.fillText('Local-first telemetry · Updated live', 274, 74);

  // Primary Action Button (target of Zoom #1 around x: 0.72, y: 0.34)
  const publishPulse = t > 2.2 && t < 3.6 ? easeInOut((t - 2.2) / 0.4) : 0;
  const btnX = 1040;
  const btnY = 30;
  const btnGrad = ctx.createLinearGradient(btnX, btnY, btnX + 200, btnY + 42);
  btnGrad.addColorStop(0, '#7c3aed');
  btnGrad.addColorStop(1, '#db2777');
  ctx.fillStyle = btnGrad;
  roundRect(ctx, btnX, btnY, 204, 42, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 14px Poppins, system-ui, sans-serif';
  ctx.fillText(publishPulse > 0.5 ? '✓ Build Ready' : 'Export Release', btnX + 46, btnY + 26);

  // 3 KPI Cards
  const kpis = [
    { label: 'Active Builds', value: t > 2.5 ? '1,284' : '1,248', delta: '+18.4%', color: '#a78bfa' },
    { label: 'Render Speed', value: '60 fps', delta: 'Local GPU', color: '#f472b6' },
    { label: 'Export Size', value: '4.2 MB', delta: 'VP9 HD', color: '#34d399' },
  ];

  kpis.forEach((kpi, idx) => {
    const cx = 274 + idx * 328;
    const cy = 108;
    ctx.fillStyle = '#1c1a22';
    roundRect(ctx, cx, cy, 310, 126, 14);
    ctx.fill();
    ctx.strokeStyle = idx === 1 && t > 1.6 && t < 4.0 ? '#7c3aed' : '#2c2935';
    ctx.lineWidth = idx === 1 && t > 1.6 && t < 4.0 ? 2 : 1;
    ctx.stroke();

    ctx.fillStyle = '#9a94a8';
    ctx.font = '500 13px Poppins, system-ui, sans-serif';
    ctx.fillText(kpi.label, cx + 22, cy + 34);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 32px "JetBrains Mono", monospace';
    ctx.fillText(kpi.value, cx + 22, cy + 80);

    ctx.fillStyle = kpi.color;
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillText(kpi.delta, cx + 22, cy + 108);
  });

  // Main Chart Card (bottom left — target of Zoom #2)
  const chartX = 274;
  const chartY = 262;
  const chartW = 638;
  const chartH = 420;

  ctx.fillStyle = '#1c1a22';
  roundRect(ctx, chartX, chartY, chartW, chartH, 16);
  ctx.fill();
  ctx.strokeStyle = '#2c2935';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#e8e6ec';
  ctx.font = '600 16px Poppins, system-ui, sans-serif';
  ctx.fillText('Frame Throughput (Last 12 Runs)', chartX + 24, chartY + 38);

  // Animated bars
  const heights = [0.42, 0.56, 0.48, 0.64, 0.72, 0.66, 0.81, 0.77, 0.88, 0.85, 0.94, 0.98];
  const grow = easeInOut(Math.min(1, t / 1.4));
  heights.forEach((ratio, i) => {
    const bw = 34;
    const gap = 14;
    const bx = chartX + 28 + i * (bw + gap);
    const maxH = 290;
    const bh = maxH * ratio * grow;
    const by = chartY + chartH - 42 - bh;
    const isHighlight = i >= 9 && t > 5.0;

    const barGrad = ctx.createLinearGradient(bx, by, bx, by + bh);
    if (isHighlight) {
      barGrad.addColorStop(0, '#db2777');
      barGrad.addColorStop(1, '#7c3aed');
    } else {
      barGrad.addColorStop(0, '#8b5cf6');
      barGrad.addColorStop(1, 'rgba(124, 58, 237, 0.25)');
    }
    ctx.fillStyle = barGrad;
    roundRect(ctx, bx, by, bw, bh, 7);
    ctx.fill();
  });

  // Right Activity Panel
  const actX = 934;
  const actY = 262;
  const actW = 310;
  const actH = 420;
  ctx.fillStyle = '#1c1a22';
  roundRect(ctx, actX, actY, actW, actH, 16);
  ctx.fill();
  ctx.strokeStyle = '#2c2935';
  ctx.stroke();

  ctx.fillStyle = '#e8e6ec';
  ctx.font = '600 16px Poppins, system-ui, sans-serif';
  ctx.fillText('Export Presets', actX + 22, actY + 38);

  const presets = [
    { name: 'YouTube 16:9 HD', tag: '1080p', active: true },
    { name: 'Reels / Shorts', tag: '9:16', active: t > 4.5 },
    { name: 'LinkedIn Square', tag: '1:1', active: false },
    { name: 'Docs Poster PNG', tag: '4K', active: false },
  ];

  presets.forEach((p, idx) => {
    const py = actY + 64 + idx * 82;
    ctx.fillStyle = p.active ? 'rgba(124, 58, 237, 0.14)' : '#15131b';
    roundRect(ctx, actX + 18, py, actW - 36, 68, 11);
    ctx.fill();
    ctx.strokeStyle = p.active ? '#7c3aed' : '#2a2634';
    ctx.stroke();

    ctx.fillStyle = '#f3f1f8';
    ctx.font = '600 14px Poppins, system-ui, sans-serif';
    ctx.fillText(p.name, actX + 34, py + 31);

    ctx.fillStyle = '#a78bfa';
    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.fillText(p.tag, actX + 34, py + 52);
  });

  // Simulated smooth cursor moving between focal points
  let cursorX = 520;
  let cursorY = 360;
  if (t < 2.2) {
    const p = easeInOut(t / 2.2);
    cursorX = lerp(420, 880, p);
    cursorY = lerp(380, 185, p);
  } else if (t < 4.5) {
    const p = easeInOut((t - 2.2) / 2.3);
    cursorX = lerp(880, 1120, p);
    cursorY = lerp(185, 52, p);
  } else if (t < 7.2) {
    const p = easeInOut((t - 4.5) / 2.7);
    cursorX = lerp(1120, 460, p);
    cursorY = lerp(52, 470, p);
  } else {
    const p = easeInOut((t - 7.2) / 1.8);
    cursorX = lerp(460, 740, p);
    cursorY = lerp(470, 350, p);
  }

  // Draw crisp pointer cursor
  ctx.save();
  ctx.translate(cursorX, cursorY);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#18121f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 22);
  ctx.lineTo(6, 17);
  ctx.lineTo(11, 26);
  ctx.lineTo(15, 24);
  ctx.lineTo(10, 15);
  ctx.lineTo(18, 15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
