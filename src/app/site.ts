import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Lang, UI } from './content';

export const REDUCED = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const TOUCH = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;

/** Estado global: idioma, scroll suave y transiciones entre páginas. */
@Injectable({ providedIn: 'root' })
export class Site {
  private readonly router = inject(Router);
  private readonly titleSvc = inject(Title);
  private readonly meta = inject(Meta);
  static readonly ORIGIN = 'https://carlosarenas-dev.github.io';

  readonly lang = signal<Lang>(this.initialLang());
  readonly t = computed(() => UI[this.lang()]);
  /** Claro u oscuro: lo que eligió la persona o, si no eligió, lo de su sistema. */
  readonly theme = signal<'light' | 'dark'>(this.initialTheme());
  /** Caricias al perro en esta visita. */
  readonly pets = signal(0);
  /** Sección a la que ir al volver a la portada. */
  pendingAnchor: string | null = null;

  private lenis?: Lenis;
  private curtain?: HTMLElement;
  private busy = false;

  /* scroll por secciones: cada gesto lleva a la siguiente parada */
  private stops: (() => number[]) | null = null;
  private snapping = false;
  private lastWheel = 0;
  private quietNeeded = false;
  private lastDelta = 0;
  static readonly SNAP_DURATION = 1.1;
  /** Arranca y frena con suavidad (sin el golpe seco del ease-out fuerte). */
  static readonly SNAP_EASE = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  constructor() {
    effect(() => {
      const l = this.lang();
      document.documentElement.lang = l;
    });
    effect(() => {
      document.documentElement.dataset['theme'] = this.theme();
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', this.theme() === 'dark' ? '#141311' : '#e6e2db');
    });
  }

  /** Título, descripción y URL canónica de la página actual (buscadores y vistas previas al compartir). */
  setPage(title: string, description: string, path: string, index = true, image = '/og.png') {
    const url = Site.ORIGIN + path;
    this.titleSvc.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:image', content: Site.ORIGIN + image });
    if (index) this.meta.removeTag('name="robots"');
    else this.meta.updateTag({ name: 'robots', content: 'noindex' });
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
  }

  private initialTheme(): 'light' | 'dark' {
    try {
      const saved = localStorage.getItem('theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {}
    return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  toggleTheme() {
    this.theme.update((t) => (t === 'light' ? 'dark' : 'light'));
    try {
      localStorage.setItem('theme', this.theme());
    } catch {}
  }

  /** Siempre arranca en español; el inglés es solo para quien lo elige en esa visita. */
  private initialLang(): Lang {
    return 'es';
  }

  toggleLang() {
    this.lang.update((l) => (l === 'es' ? 'en' : 'es'));
  }

  initScroll(curtain: HTMLElement) {
    this.curtain = curtain;
    if (REDUCED) return;
    // con el modo secciones activo, Lenis ignora la rueda: la gestiona onWheel()
    this.lenis = new Lenis({ autoRaf: false, lerp: 0.09, wheelMultiplier: 1, virtualScroll: (d) => !(this.stops && d.event.type === 'wheel') });
    this.lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => this.lenis?.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /** La portada activa el scroll por secciones (solo con ratón; en pantallas táctiles se deja el scroll normal). */
  enableSnap(stops: () => number[]) {
    if (TOUCH) return () => undefined;
    this.stops = stops;
    addEventListener('wheel', this.onWheel, { passive: false });
    addEventListener('keydown', this.onKey);
    return () => {
      this.stops = null;
      removeEventListener('wheel', this.onWheel);
      removeEventListener('keydown', this.onKey);
    };
  }

  private readonly onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || !this.stops) return;
    e.preventDefault();
    // Firefox puede medir en líneas o páginas: todo a píxeles
    const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    const now = performance.now();
    const gap = now - this.lastWheel;
    const prev = this.lastDelta;
    this.lastWheel = now;
    this.lastDelta = Math.abs(dy);
    if (this.snapping || this.busy || dy === 0) return;
    // tras un salto, la inercia del trackpad sigue mandando eventos cada vez más débiles:
    // se ignoran, salvo que haya una pausa o el gesto vuelva a crecer (un gesto nuevo)
    if (this.quietNeeded) {
      const fresh = gap > 120 || (Math.abs(dy) > prev * 1.6 && Math.abs(dy) > 12);
      if (!fresh) return;
      this.quietNeeded = false;
    }
    this.step(dy > 0 ? 1 : -1);
  };

  private readonly onKey = (e: KeyboardEvent) => {
    if (!this.stops || this.snapping || this.busy) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const down = ['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey && tag !== 'BUTTON' && tag !== 'A');
    const up = ['ArrowUp', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey);
    if (!down && !up) return;
    e.preventDefault();
    this.step(down ? 1 : -1);
  };

  /** Siguiente parada en esa dirección (una por sección; las más altas que la pantalla tienen varias). */
  private step(dir: 1 | -1) {
    const y = window.scrollY;
    const list = this.stops!().sort((a, b) => a - b);
    const target = dir > 0 ? list.find((v) => v > y + 4) : [...list].reverse().find((v) => v < y - 4);
    if (target === undefined) return;
    this.glide(target);
  }

  private glide(y: number) {
    this.snapping = true;
    const done = () => {
      this.snapping = false;
      this.quietNeeded = true;
    };
    if (this.lenis) {
      this.lenis.resize();
      this.lenis.scrollTo(y, { duration: Site.SNAP_DURATION, easing: Site.SNAP_EASE, lock: true, force: true, onComplete: done });
    } else {
      window.scrollTo({ top: y, behavior: REDUCED ? 'auto' : 'smooth' });
      setTimeout(done, 600);
    }
  }

  scrollTo(target: string | number, immediate = false, offset = 0) {
    const el = typeof target === 'string' ? document.getElementById(target) : null;
    if (typeof target === 'string' && !el) return;
    // tras cambiar de página el alto guardado por Lenis es el de la anterior: hay que recalcularlo
    this.lenis?.resize();
    if (this.lenis) this.lenis.scrollTo(el ?? (target as number), { offset, duration: Site.SNAP_DURATION, easing: Site.SNAP_EASE, immediate, force: true });
    else if (el) el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
    else window.scrollTo({ top: target as number });
  }

  /** Ir a una sección de la portada (aunque estemos en otra página). */
  section(id: string) {
    if (this.router.url.split('#')[0] === '/') this.scrollTo(id);
    else {
      this.pendingAnchor = id;
      this.go('/');
    }
  }

  /** La portada la llama cuando ya ha montado sus secciones. */
  consumeAnchor() {
    const a = this.pendingAnchor;
    this.pendingAnchor = null;
    if (a) this.scrollTo(a, true);
  }

  /** Navegar con cortina: sube un panel de color, cambia la página y se retira. */
  async go(url: string) {
    if (this.busy) return;
    const c = this.curtain;
    if (!c || REDUCED) {
      await this.router.navigateByUrl(url);
      this.afterNav();
      return;
    }
    this.busy = true;
    this.lenis?.stop();
    await gsap.timeline()
      .set(c, { display: 'block', yPercent: 100, borderRadius: '50% 50% 0 0 / 12vh 12vh 0 0' })
      .to(c, { yPercent: 0, borderRadius: '0% 0% 0 0 / 0vh 0vh 0 0', duration: 0.7, ease: 'power4.inOut' });
    await this.router.navigateByUrl(url);
    this.afterNav();
    this.lenis?.start();
    await gsap.timeline()
      .to(c, { yPercent: -100, borderRadius: '0 0 50% 50% / 0 0 12vh 12vh', duration: 0.8, ease: 'power4.inOut', delay: 0.1 })
      .set(c, { display: 'none' });
    this.busy = false;
  }

  private afterNav() {
    window.scrollTo(0, 0);
    this.lenis?.scrollTo(0, { immediate: true });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }
}
