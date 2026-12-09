import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { AREAS, Area, EXPERIENCE, LEVELS, PROFILE, PROJECTS, SKILLS, SOFT_SKILLS, STATEMENT, STATS } from '../content';
import { fontsReady, projectImage } from '../gl/project-image';
import { KeysScene } from '../hero/keys-scene';
import { BgScene } from '../gl/bg-scene';
import { REDUCED, Site, TOUCH } from '../site';
import { MagneticDirective } from '../ui/magnetic';

export const ACCENT = '#ff3b30';
const LEVEL_RANK = { advanced: 0, intermediate: 1, basic: 2 } as const;

@Component({
  selector: 'app-home',
  imports: [MagneticDirective],
  templateUrl: './home.html',
  styleUrl: './home.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  readonly site = inject(Site);
  readonly t = this.site.t;
  readonly L = this.site.lang;
  readonly touch = TOUCH;

  readonly profile = PROFILE;
  readonly statement = STATEMENT;
  readonly stats = STATS;
  readonly experience = EXPERIENCE;
  readonly projects = PROJECTS;
  readonly levels = LEVELS;
  /** Técnicas agrupadas por área (Backend, Frontend…); dentro, las de nivel avanzado primero. */
  readonly groups = (Object.keys(AREAS) as Area[]).map((id) => ({
    id,
    name: AREAS[id],
    skills: SKILLS.filter((s) => s.area === id).sort((a, b) => LEVEL_RANK[a.level] - LEVEL_RANK[b.level]),
  }));
  readonly softSkills = SOFT_SKILLS;

  readonly openJob = signal(0);
  readonly hovered = signal<string | null>(null);
  readonly copied = signal(false);
  readonly images = signal<Record<string, string>>({});

  private readonly heroEl = viewChild.required<ElementRef<HTMLElement>>('hero');
  private readonly stageEl = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly previewEl = viewChild.required<ElementRef<HTMLElement>>('preview');
  private readonly bgEl = viewChild.required<ElementRef<HTMLElement>>('bg');
  private bg?: BgScene;
  private readonly jobCard = viewChild.required<ElementRef<HTMLElement>>('jobCard');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private scene?: KeysScene;
  private ctx?: gsap.Context;
  private textCtx?: gsap.Context;

  constructor() {
    const destroyRef = inject(DestroyRef);

    // al cambiar de idioma, los textos partidos se vuelven a animar
    effect(() => {
      this.L();
      untracked(() => {
        if (this.ctx) requestAnimationFrame(() => this.animateText(true));
      });
    });

    afterNextRender(async () => {

      await fontsReady();
      this.images.set(Object.fromEntries(PROJECTS.map((p) => [p.id, p.shot ?? projectImage(p.id, ACCENT)])));

      this.scene = new KeysScene(this.stageEl().nativeElement, {
        accent: ACCENT,
        intro: !this.site.introPlayed && !REDUCED,
        onEnter: () => this.site.scrollTo('sobre'),
      });
      this.site.introPlayed = true;
      this.bg = new BgScene(this.bgEl().nativeElement, ACCENT, REDUCED);
      this.animate();
      this.animateText(false);
      this.setupPreview(destroyRef);
      destroyRef.onDestroy(this.site.enableSnap(() => this.stops()));
      this.site.consumeAnchor();
    });

    destroyRef.onDestroy(() => {
      this.scene?.dispose();
      this.bg?.dispose();
      this.ctx?.revert();
      this.textCtx?.revert();
    });
  }

  /** Paradas del scroll por secciones: el inicio de cada una (y más si alguna no cabe en pantalla). */
  private stops(): number[] {
    const vh = innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    const out = [0];
    this.host.nativeElement.querySelectorAll<HTMLElement>('.sec').forEach((sec) => {
      const top = sec.getBoundingClientRect().top + scrollY;
      const h = sec.offsetHeight;
      out.push(top);
      // solo se añaden paradas intermedias si de verdad no cabe (unos píxeles de más no cuentan)
      if (h > vh + 40) {
        for (let y = top + vh; y < top + h - vh; y += vh) out.push(y);
        out.push(top + h - vh);
      }
    });
    return [...new Set(out.map((y) => Math.round(Math.min(Math.max(y, 0), max))))];
  }


  /** Animaciones ligadas al scroll (todo menos los textos partidos). */
  private animate() {
    this.ctx?.revert();
    const root = this.host.nativeElement;
    this.ctx = gsap.context(() => {
      if (REDUCED) return;
      const hero = this.heroEl().nativeElement;
      gsap.from('.hero-foot > *', { y: 30, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, delay: this.site.introPlayed ? 0.2 : 1.2 });
      // el hero se encoge como una tarjeta mientras la siguiente sección sube por encima
      gsap.to('.hero-inner', {
        scale: 0.9,
        borderRadius: 36,
        opacity: 0.35,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true, pin: true, pinSpacing: false },
      });

      const st = (trigger: Element, start = 'top 85%') => ({ trigger, start, once: true });

      // fondo: aparece mientras el hero se retira (se calcula a mano: el hero está fijado y medirlo como disparador falla)
      const bg = this.bgEl().nativeElement;
      const fade = () => {
        const o = Math.min(Math.max(scrollY / (innerHeight * 0.85), 0), 1);
        bg.style.opacity = String(o);
        this.bg?.setActive(o > 0.01);
      };
      fade();
      ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          fade();
          this.bg?.setScroll(self.progress);
        },
        onRefresh: fade,
      });

      // entrada de cada sección: sus bloques suben y se enfocan en cascada, en el orden en que se leen
      const BLOCKS = '.kicker, .bio > *, .stat, .exp-tab, .exp-card, .prow, .col-head, .group, .soft, .btn-big, .pill, .foot';
      gsap.utils.toArray<HTMLElement>('.sec').forEach((sec) => {
        const items = sec.querySelectorAll<HTMLElement>(BLOCKS);
        if (!items.length) return;
        gsap.from(items, {
          y: 36,
          opacity: 0,
          filter: 'blur(6px)',
          duration: 1.1,
          ease: 'expo.out',
          stagger: { each: 0.045, from: 'start' },
          clearProps: 'transform,opacity,filter',
          scrollTrigger: st(sec, 'top 55%'),
        });
      });

      gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
        // admite prefijo y sufijo (+8, 1500+); lo que no es número (∞) se queda tal cual
        const m = /^(\D*)(\d+)(.*)$/.exec(el.dataset['count'] ?? '');
        if (!m) return;
        const [, prefix, num, suffix] = m;
        const end = Number(num);
        const o = { v: 0 };
        gsap.to(o, { v: end, duration: 1.8, delay: 0.3, ease: 'power3.out', scrollTrigger: st(el, 'top 90%'), onUpdate: () => (el.textContent = prefix + Math.round(o.v) + suffix) });
      });
    }, root);
    ScrollTrigger.refresh();
  }

  /**
   * Frase y títulos partidos con SplitText. Viven en su propio contexto porque al cambiar de idioma
   * Angular rehace esos elementos y hay que volver a partirlos (sin repetir el resto de animaciones).
   */
  private animateText(langChange: boolean) {
    this.textCtx?.revert();
    const root = this.host.nativeElement;
    this.textCtx = gsap.context(() => {
      if (REDUCED) return;
      const words = SplitText.create('.statement', { type: 'words' });
      gsap.fromTo(words.words, { opacity: 0.14 }, {
        opacity: 1,
        stagger: 0.1,
        ease: 'none',
        scrollTrigger: { trigger: '.statement', start: 'top 80%', end: 'bottom 45%', scrub: true },
      });
      if (langChange) return;
      gsap.utils.toArray<HTMLElement>('.title').forEach((el) => {
        const split = SplitText.create(el, { type: 'lines,words', mask: 'lines' });
        gsap.from(split.words, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.04, scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
      });
    }, root);
    ScrollTrigger.refresh();
  }

  /* ── experiencia: pestañas ── */
  selectJob(i: number) {
    if (this.openJob() === i) return;
    this.openJob.set(i);
    if (REDUCED) return;
    // Angular repinta la tarjeta en el siguiente frame; entonces entra su contenido
    requestAnimationFrame(() => {
      const card = this.jobCard().nativeElement;
      gsap.fromTo(card.querySelectorAll('h3, .role-sm, .exp-meta, li'), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.03 });
    });
  }

  /* ── proyectos: vista previa que sigue al cursor ── */
  private setupPreview(destroyRef: DestroyRef) {
    if (TOUCH) return;
    const el = this.previewEl().nativeElement;
    gsap.set(el, { xPercent: -50, yPercent: -50, scale: 0 });
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
    let px = -1;
    let py = -1;
    let settle = 0;
    const move = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      xTo(px);
      yTo(py);
      // red de seguridad: si el cursor ya no está sobre un proyecto, la vista previa se va
      if (this.hovered() && !(e.target as Element | null)?.closest?.('.prow')) this.leaveProjects();
    };
    // al hacer scroll la lista pasa bajo el cursor quieto: se oculta, y al parar se mira qué hay realmente debajo
    const hide = () => {
      this.scrollingUntil = performance.now() + 180;
      this.leaveProjects();
      clearTimeout(settle);
      settle = window.setTimeout(() => {
        const row = px < 0 ? null : document.elementFromPoint(px, py)?.closest<HTMLElement>('.prow');
        const id = row ? PROJECTS[[...this.host.nativeElement.querySelectorAll('.prow')].indexOf(row)]?.id : undefined;
        if (id) this.enterProject(id);
      }, 220);
    };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('scroll', hide, { passive: true });
    destroyRef.onDestroy(() => {
      clearTimeout(settle);
      removeEventListener('pointermove', move);
      removeEventListener('scroll', hide);
    });
  }

  enterProject(id: string) {
    if (performance.now() < this.scrollingUntil) return;
    this.hovered.set(id);
    if (TOUCH) return;
    const i = PROJECTS.findIndex((p) => p.id === id);
    const el = this.previewEl().nativeElement;
    gsap.to(el, { scale: 1, duration: 0.5, ease: 'power3.out' });
    gsap.to(el.querySelector('.reel'), { yPercent: -100 * i, duration: 0.7, ease: 'power3.inOut' });
  }

  private scrollingUntil = 0;

  leaveProjects() {
    this.hovered.set(null);
    if (TOUCH) return;
    gsap.to(this.previewEl().nativeElement, { scale: 0, duration: 0.4, ease: 'power3.in' });
  }

  open(id: string) {
    this.leaveProjects();
    this.site.go('/proyecto/' + id);
  }

  levelName(id: string) {
    return LEVELS.find((l) => l.id === id)!.name[this.L()];
  }

  /* ── contacto ── */
  async copy() {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1800);
    } catch {
      location.href = 'mailto:' + PROFILE.email;
    }
  }

}
