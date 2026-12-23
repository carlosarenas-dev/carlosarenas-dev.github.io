import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import gsap from 'gsap';
import { REDUCED, Site } from '../site';

/* Mi perro, de perfil y mirando a la derecha: pelo rizado (nubes de círculos) blanco y gris,
   cabeza y oreja larga casi negras, cara gris con barba, nariz negra y una cola larga. */
const C = { w: '#f3f0ea', l: '#d6d0c6', m: '#a39d94', g: '#8d8780', d: '#3d3a37', k: '#111' };

interface Dot { x: number; y: number; r: number; c: string }
interface Part { cls: string; dots: Dot[]; extra?: Dot[] }

/** Aleatorio con semilla: el perro sale siempre igual. */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const fur = (r: () => number) => {
  const v = r();
  return v < 0.5 ? C.w : v < 0.82 ? C.l : C.m;
};

/** Un bulto de rizos con forma de elipse: borde ondulado y relleno manchado. */
function cloud(cx: number, cy: number, rx: number, ry: number, seed: number): Dot[] {
  const r = rng(seed);
  const out: Dot[] = [];
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 9) out.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, r: 4.6 + r() * 1.6, c: fur(r) });
  for (let y = cy - ry + 3; y <= cy + ry - 3; y += 5.5)
    for (let x = cx - rx + 3; x <= cx + rx - 3; x += 5.5) {
      const jx = x + (r() - 0.5) * 3;
      const jy = y + (r() - 0.5) * 3;
      if (((jx - cx) / rx) ** 2 + ((jy - cy) / ry) ** 2 < 1) out.push({ x: jx, y: jy, r: 4.4 + r() * 1.8, c: fur(r) });
    }
  return out;
}

/** Una pata peluda; las del lado de atrás, más grises. */
function leg(x: number, seed: number, far: boolean): Dot[] {
  const r = rng(seed);
  const out: Dot[] = [];
  for (let y = 46; y <= 68; y += 5.5) out.push({ x: x + (r() - 0.5) * 1.5, y, r: 4.6 + r() * 0.8, c: far ? (r() < 0.5 ? C.l : C.m) : fur(r) });
  out.push({ x: x + 1, y: 72.5, r: 4.2, c: far ? C.m : C.l });
  return out;
}

/** La cola: larga, en curva hacia arriba y atrás. */
function tail(seed: number): Dot[] {
  const r = rng(seed);
  const out: Dot[] = [];
  const [p0, p1, p2] = [[26, 32], [6, 30], [8, 6]];
  for (let t = 0; t <= 1.0001; t += 0.07) {
    const x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0];
    const y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1];
    out.push({ x: x + (r() - 0.5) * 2, y: y + (r() - 0.5) * 2, r: 5 - t * 1.6, c: fur(r) });
  }
  return out;
}

const PARTS: Part[] = [
  { cls: 'leg b', dots: leg(38, 11, true) },
  { cls: 'leg a', dots: leg(76, 12, true) },
  { cls: 'tail', dots: tail(5) },
  { cls: 'body', dots: [...cloud(52, 36, 28, 12, 7), { x: 76, y: 38, r: 8, c: C.w }, { x: 80, y: 31, r: 7.5, c: C.l }, { x: 74, y: 30, r: 7, c: C.w }] },
  { cls: 'leg a', dots: leg(32, 13, false) },
  { cls: 'leg b', dots: leg(70, 14, false) },
  {
    cls: 'head',
    dots: [
      { x: 86, y: 18, r: 9, c: C.d }, { x: 93, y: 14, r: 8, c: C.d }, { x: 98, y: 19, r: 7, c: C.d }, { x: 90, y: 25, r: 7, c: C.d },
      { x: 100, y: 25, r: 6, c: C.g }, { x: 106, y: 26.5, r: 4.6, c: C.g },
      { x: 94, y: 31, r: 5, c: C.l }, { x: 99.5, y: 32, r: 4.8, c: C.w }, { x: 104.5, y: 31.5, r: 4, c: C.l },
    ],
    extra: [{ x: 110, y: 25.5, r: 2.6, c: C.k }, { x: 96.5, y: 19.5, r: 1.8, c: C.k }, { x: 97.1, y: 18.9, r: 0.55, c: '#fff' }],
  },
  { cls: 'ear', dots: [{ x: 84, y: 20, r: 6, c: C.d }, { x: 82.5, y: 27, r: 5.6, c: C.d }, { x: 81.5, y: 33.5, r: 5, c: C.d }, { x: 84.5, y: 37, r: 4, c: C.d }] },
];

/* Se dibuja el vector en un lienzo pequeño (2 unidades = 1 píxel) y se amplía sin suavizado:
   un sprite pixelado que conserva la forma del dibujo. Cada píxel se ajusta a la paleta. */
const UNIT = 0.5;
const SPR_W = 62;
const SPR_H = 40;
const ZOOM = 4;
const DOG_W = SPR_W * ZOOM;
/** Puntos de giro de cada parte animada (en unidades del dibujo). */
const PIVOT: Record<string, [number, number]> = { tail: [26, 32], ear: [84, 15] };

function hex(c: string): [number, number, number] {
  const h = c.length === 4 ? c.slice(1).split('').map((d) => d + d).join('') : c.slice(1, 7);
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

@Component({
  selector: 'app-dog',
  template: `
    <div class="yard" #yard>
      <button type="button" #dog class="dog" [attr.aria-label]="site.t().pet" (click)="pet()">
        <canvas #cv [width]="w" [height]="h"></canvas>
      </button>
    </div>
  `,
  styles: `
    :host { display: flex; }
    .yard { position: relative; flex: 1; min-height: 176px; border-bottom: var(--bw) solid var(--edge); overflow: hidden; }
    .dog { position: absolute; bottom: 0; left: 0; width: 248px; height: 160px; padding: 0; cursor: grab; will-change: transform; -webkit-tap-highlight-color: transparent; }
    .dog:active { cursor: grabbing; }
    .dog:focus-visible { outline-offset: -4px; }
    canvas { display: block; width: 100%; height: 100%; image-rendering: pixelated; }

  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DogComponent {
  readonly w = SPR_W;
  readonly h = SPR_H;
  readonly walking = signal(!REDUCED);
  readonly site = inject(Site);
  /** Al acariciarlo: se queda quieto, salta y mueve la cola deprisa. */
  private happy = 0;
  private jump = { y: 0 };
  private pos = { x: 24, dir: 1 };

  private readonly yard = viewChild.required<ElementRef<HTMLElement>>('yard');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('cv');
  private readonly btn = viewChild.required<ElementRef<HTMLElement>>('dog');
  private palette: [number, number, number][] = [];
  private line = '';

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const yard = this.yard().nativeElement;
      const cv = this.canvas().nativeElement;
      const el = this.btn().nativeElement;
      const ctx = cv.getContext('2d', { willReadFrequently: true })!;
      const p = this.pos;
      let pause = 0;
      let raf = 0;
      let last = performance.now();
      let acc = 0;
      let t = 0;
      const place = () =>
        (el.style.transform = `translate(${Math.round(p.x / ZOOM) * ZOOM}px, ${Math.round(this.jump.y / ZOOM) * ZOOM}px)` + (p.dir < 0 ? ' scaleX(-1)' : ''));
      this.place = place;
      this.render(ctx, 0, false);
      place();
      if (REDUCED) return;
      const loop = (now: number) => {
        const dt = Math.min((now - last) / 16.7, 3);
        last = now;
        t += dt / 60;
        if (this.happy > 0) {
          this.happy -= dt;
          this.walking.set(false);
          if (this.happy <= 0) pause = 30;
        } else if (pause > 0) {
          pause -= dt;
          if (pause <= 0) this.walking.set(true);
        } else {
          p.x += p.dir * 0.9 * dt;
          const max = yard.clientWidth - DOG_W;
          if (p.x > max || p.x < 0) {
            p.x = Math.max(0, Math.min(p.x, max));
            p.dir *= -1;
            pause = 70;
          } else if (Math.random() < 0.002) pause = 120; // a veces se para a mirar
          if (pause > 0) this.walking.set(false);
        }
        // a 12 cuadros por segundo, como un sprite
        if ((acc += dt) >= 5) {
          acc = 0;
          this.render(ctx, t, this.walking());
        }
        place();
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      destroyRef.onDestroy(() => cancelAnimationFrame(raf));
    });
  }

  private place = () => {};

  /** Caricia: salta, mueve la cola y suelta corazones pixelados. */
  pet() {
    this.site.pets.update((n) => n + 1);
    this.happy = 110;
    if (REDUCED) return;
    gsap.killTweensOf(this.jump);
    gsap.timeline()
      .to(this.jump, { y: -20, duration: 0.18, ease: 'power2.out' })
      .to(this.jump, { y: 0, duration: 0.32, ease: 'bounce.out' });
    const yard = this.yard().nativeElement;
    // la cabeza está a la derecha del sprite (o a la izquierda si mira hacia atrás)
    const headX = this.pos.x + (this.pos.dir > 0 ? DOG_W - 60 : 40);
    for (let i = 0; i < 3; i++) {
      const h = document.createElement('span');
      h.style.cssText = 'position:absolute;width:21px;height:18px;pointer-events:none;color:var(--accent)';
      h.innerHTML = '<svg viewBox="0 0 7 6" aria-hidden="true" style="display:block;width:100%;height:100%;shape-rendering:crispEdges"><path fill="currentColor" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z"/></svg>';
      h.style.left = `${headX}px`;
      h.style.bottom = '120px';
      yard.appendChild(h);
      gsap.fromTo(
        h,
        { y: 0, x: 0, scale: 0.4, opacity: 1 },
        {
          y: -70 - i * 18,
          x: (i - 1) * 26,
          scale: 1,
          opacity: 0,
          duration: 1.1,
          delay: i * 0.12,
          ease: 'power2.out',
          // a saltos de 3 px, como el sprite
          modifiers: { x: gsap.utils.unitize((v) => Math.round(v / 3) * 3), y: gsap.utils.unitize((v) => Math.round(v / 3) * 3) },
          onComplete: () => h.remove(),
        },
      );
    }
  }

  private render(ctx: CanvasRenderingContext2D, t: number, walking: boolean) {
    // el contorno cambia con el tema claro/oscuro
    const line = getComputedStyle(ctx.canvas).getPropertyValue('--dog-line').trim() || '#2a2826';
    if (line !== this.line) {
      this.line = line;
      this.palette = [...new Set([...Object.values(C), '#ffffff', line])].map(hex);
    }
    const step = Math.sin(t * Math.PI * 4) * (walking ? 16 : 0);
    const angle: Record<string, number> = {
      'leg a': step,
      'leg b': -step,
      tail: Math.sin(t * Math.PI * (this.happy > 0 ? 12 : walking ? 5.5 : 3)) * (this.happy > 0 ? 16 : 10),
      ear: walking ? Math.sin(t * Math.PI * 4) * 7 : 0,
    };
    const bob = walking && Math.sin(t * Math.PI * 8) > 0 ? -1 : 0;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, SPR_W, SPR_H);
    ctx.setTransform(UNIT, 0, 0, UNIT, 2 * UNIT, bob * 2 * UNIT);
    for (const p of PARTS) {
      ctx.save();
      const a = angle[p.cls] ?? 0;
      if (a) {
        const [px, py] = PIVOT[p.cls] ?? [p.dots[0].x, 42];
        ctx.translate(px, py);
        ctx.rotate((a * Math.PI) / 180);
        ctx.translate(-px, -py);
      }
      const dot = (d: Dot, r: number, c: string) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
        ctx.fill();
      };
      p.dots.forEach((d) => dot(d, d.r + 1.4, line));
      p.dots.forEach((d) => dot(d, d.r, d.c));
      p.extra?.forEach((d) => dot(d, Math.max(d.r, 1.2), d.c));
      ctx.restore();
    }

    // cada píxel: opaco o vacío, y al color de la paleta más cercano
    const img = ctx.getImageData(0, 0, SPR_W, SPR_H);
    const px = img.data;
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 110) {
        px[i + 3] = 0;
        continue;
      }
      const r = px[i], g = px[i + 1], b = px[i + 2];
      let best = this.palette[0];
      let bd = Infinity;
      for (const q of this.palette) {
        const d = (q[0] - r) ** 2 + (q[1] - g) ** 2 + (q[2] - b) ** 2;
        if (d < bd) { bd = d; best = q; }
      }
      px[i] = best[0]; px[i + 1] = best[1]; px[i + 2] = best[2]; px[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
}
