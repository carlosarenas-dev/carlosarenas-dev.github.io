/** Imágenes de los proyectos dibujadas con canvas (no hay capturas reales): una composición por proyecto. */

const BG = '#141311';
const INK = '#f1f0ea';
/** Lienzo del dibujo; se coloca dentro de una ventana del tamaño de las capturas reales. */
const W = 1200;
const H = 900;
const OUT_W = 1600;
const OUT_H = 1000;
const BAR = 64;

export async function fontsReady() {
  await Promise.all([
    document.fonts.load('600 88px "Switzer"'),
    document.fonts.load('500 20px "Switzer"'),
  ]).catch(() => undefined);
}

function devcomponents(ctx: CanvasRenderingContext2D, accent: string) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  const x0 = 120, y0 = 160, cols = [0, 140, 520, 760, 960];
  ctx.strokeStyle = 'rgba(241,240,234,.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(x0, y0 + i * 46); ctx.lineTo(x0 + 960, y0 + i * 46); ctx.stroke(); }
  ctx.fillStyle = 'rgba(241,240,234,.45)';
  ctx.font = '500 18px "Switzer", sans-serif';
  ['ID', 'COMPONENT', 'STATUS', 'EXPORT'].forEach((t, i) => ctx.fillText(t, x0 + cols[i] + 14, y0 + 30));
  for (let i = 1; i < 12; i++) {
    const y = y0 + i * 46 + 28;
    ctx.fillStyle = 'rgba(241,240,234,.4)';
    ctx.fillText(String(i).padStart(3, '0'), x0 + 14, y);
    ctx.fillStyle = 'rgba(241,240,234,.22)';
    ctx.fillRect(x0 + cols[1] + 14, y - 12, 80 + ((i * 53) % 200), 8);
    ctx.fillRect(x0 + cols[3] + 14, y - 12, 30 + ((i * 37) % 90), 8);
    ctx.fillStyle = i % 3 ? 'rgba(241,240,234,.22)' : accent;
    ctx.beginPath(); ctx.arc(x0 + cols[2] + 24, y - 8, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.save();
  ctx.translate(760, 420);
  ctx.rotate(-0.1);
  ctx.fillStyle = accent;
  ctx.beginPath(); ctx.roundRect(-180, -54, 360, 108, 20); ctx.fill();
  ctx.fillStyle = BG;
  ctx.font = '600 34px "Switzer", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('<dc-table />', 0, 12);
  ctx.restore();
}

function mediaflip(ctx: CanvasRenderingContext2D, accent: string) {
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, 110);
  ctx.fillRect(0, H - 110, W, 110);
  ctx.fillStyle = accent;
  for (let x = 30; x < W; x += 80) { ctx.beginPath(); ctx.roundRect(x, 36, 44, 38, 8); ctx.fill(); ctx.beginPath(); ctx.roundRect(x, H - 74, 44, 38, 8); ctx.fill(); }
  ctx.fillStyle = BG;
  ctx.textAlign = 'center';
  ctx.font = '600 176px "Switzer", sans-serif';
  ctx.fillText('Media', W / 2, 370);
  ctx.fillText('Flip', W / 2, 580);
  ctx.font = '500 28px "Switzer", sans-serif';
  ctx.fillText('.SWF → .GIF    .MOV → .MP4', W / 2, 715);
}

function helpcore(ctx: CanvasRenderingContext2D, accent: string) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  const cx = W / 2, cy = H / 2, R = 290;
  const names = ['GATEWAY', 'AUTH', 'CONFIG', 'REGISTRY', 'TICKETS', 'NOTIFY'];
  ctx.strokeStyle = 'rgba(241,240,234,.3)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 10]);
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  names.forEach((n, i) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 6;
    const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
    ctx.strokeStyle = 'rgba(241,240,234,.3)';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = '#232326';
    ctx.beginPath(); ctx.arc(x, y, 64, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = '500 17px "Switzer", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(n, x, y + 6);
  });
  ctx.fillStyle = accent;
  ctx.beginPath(); ctx.arc(cx, cy, 92, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = BG;
  ctx.font = '600 44px "Switzer", sans-serif';
  ctx.fillText('core', cx, cy + 15);
}

const DRAW: Record<string, (ctx: CanvasRenderingContext2D, accent: string) => void> = { devcomponents, mediaflip, helpcore };
const cache = new Map<string, string>();

export function projectImage(id: string, accent: string): string {
  const hit = cache.get(id);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = OUT_W;
  c.height = OUT_H;
  const ctx = c.getContext('2d')!;
  // ventana: fondo oscuro, barra superior con el nombre del proyecto
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, OUT_W, OUT_H);
  ctx.fillStyle = '#1d1c19';
  ctx.fillRect(0, 0, OUT_W, BAR);
  ctx.fillStyle = 'rgba(241,240,234,.22)';
  for (let i = 0; i < 3; i++) ctx.fillRect(28 + i * 26, BAR / 2 - 7, 14, 14);
  ctx.fillStyle = 'rgba(241,240,234,.6)';
  ctx.font = '500 24px "Switzer", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(id + '/', OUT_W / 2, BAR / 2 + 8);
  ctx.textAlign = 'left';
  const k = (OUT_H - BAR) / H;
  ctx.save();
  ctx.translate((OUT_W - W * k) / 2, BAR);
  ctx.scale(k, k);
  (DRAW[id] ?? helpcore)(ctx, accent);
  ctx.restore();
  const url = c.toDataURL('image/jpeg', 0.9);
  cache.set(id, url);
  return url;
}
