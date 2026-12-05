import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import gsap from 'gsap';
import { AREAS, EDUCATION, EXPERIENCE, LEVELS, Lang, PROFILE, PROJECTS, SKILLS, STATS, UI } from '../content';

type View = 'lang' | 'main' | 'whoami' | 'exp' | 'projects' | 'project' | 'stack' | 'edu' | 'contact';
interface Option { label: string; sub?: string; meta?: string; tags?: string[]; kind?: 'card' | 'action'; run: () => unknown }

const SECTIONS = ['whoami', 'exp', 'projects', 'stack', 'edu', 'contact'] as const;

const REDUCED = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const GLYPHS = '<>/\\_-=+*#01';
const slug = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

@Component({
  selector: 'app-terminal',
  templateUrl: './terminal.html',
  styleUrl: './terminal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.on]': 'shown()', '[class.live]': 'active()' },
})
export class TerminalComponent {
  readonly active = input(false);
  readonly shutdown = output<void>();

  readonly profile = PROFILE;
  readonly experience = EXPERIENCE;
  readonly education = EDUCATION;
  readonly stats = STATS;
  readonly areas = AREAS;
  readonly levels = LEVELS.map((l) => ({ ...l, skills: SKILLS.filter((s) => s.level === l.id) }));

  readonly view = signal<View>('lang');
  readonly projectIndex = signal(0);
  readonly options = signal<Option[]>([]);
  readonly cursor = signal(0);
  readonly shown = signal(false);
  readonly lang = signal<Lang>('es');
  readonly t = computed(() => UI[this.lang()]);
  readonly project = computed(() => PROJECTS[this.projectIndex()]);
  readonly title = computed(() => {
    const v = this.view();
    if (v === 'project') return this.project().name;
    if (v === 'lang' || v === 'main') return '';
    return this.t().m[v];
  });

  /** Número de sección ("02") para el encabezado. */
  readonly sectionNo = computed(() => {
    const v = this.view() === 'project' ? 'projects' : this.view();
    const i = SECTIONS.indexOf(v as (typeof SECTIONS)[number]);
    return i < 0 ? '' : String(i + 1).padStart(2, '0');
  });
  readonly desc = computed(() => {
    const d: Record<string, string> = this.t().desc;
    return d[this.view()] ?? '';
  });
  /** Dato breve de cada sección: se usa en las tarjetas del menú y en el encabezado. */
  readonly metas = computed<Record<string, string>>(() => {
    const t = this.t();
    return {
      whoami: PROFILE.base[this.lang()],
      exp: `${EXPERIENCE.length} ${t.labels.jobs}`,
      projects: `${PROJECTS.length} ${t.labels.items}`,
      stack: `${SKILLS.length} ${t.labels.skills}`,
      edu: 'Cibertec · UPC',
      contact: 'email · CV',
    };
  });
  readonly eyebrow = computed(() => {
    const v = this.view();
    return v === 'project' ? `${this.t().m.projects} · ${this.projectIndex() + 1}/${PROJECTS.length}` : (this.metas()[v] ?? '');
  });
  readonly menuStyle = computed(() => (this.view() === 'main' || this.view() === 'lang' ? 'grid' : 'list'));
  readonly cards = computed(() => this.options().filter((o) => o.kind !== 'action'));
  readonly actions = computed(() => this.options().filter((o) => o.kind === 'action'));

  /** Ruta tipo carlos-arenas / proyectos / helpcore */
  readonly crumbs = computed(() => {
    const root = slug(PROFILE.name);
    const v = this.view();
    const m = this.t().m;
    if (v === 'lang' || v === 'main') return [root];
    if (v === 'project') return [root, slug(m.projects), slug(this.project().name)];
    return [root, slug(m[v])];
  });

  private readonly root = viewChild.required<ElementRef<HTMLElement>>('root');
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly injector = inject(Injector);
  private booted = false;
  private moving = false;

  constructor() {
    effect(() => {
      if (this.active()) untracked(() => this.powerOn());
    });
  }

  // ── input ───────────────────────────────────────────────────
  @HostListener('window:keydown', ['$event'])
  onKey(e: KeyboardEvent) {
    if (!this.active() || this.moving) return;
    const n = this.options().length;
    switch (e.key) {
      case 'Escape':
      case 'Backspace':
        this.back();
        break;
      case 'ArrowDown':
      case 'ArrowRight':
        if (n) this.cursor.update((c) => (c + 1) % n);
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        if (n) this.cursor.update((c) => (c - 1 + n) % n);
        break;
      case 'Enter':
        this.choose(this.cursor());
        break;
      default: {
        const i = Number(e.key) - 1;
        if (Number.isInteger(i) && i >= 0 && i < n) this.choose(i);
        else return;
      }
    }
    e.preventDefault();
  }

  choose(i: number) {
    const o = this.options()[i];
    if (!o || this.moving) return;
    this.cursor.set(i);
    o.run();
  }

  back() {
    if (this.moving) return;
    switch (this.view()) {
      case 'lang':
        return;
      case 'main':
        return this.powerOff();
      case 'project':
        return this.go('projects');
      default:
        return this.go('main');
    }
  }

  // ── navegación ──────────────────────────────────────────────
  private async go(v: View, project?: number) {
    if (this.moving) return;
    this.moving = true;
    const el = this.stage().nativeElement;
    if (!REDUCED) await gsap.to(el, { opacity: 0, y: -10, duration: 0.22, ease: 'power2.in' });
    if (project !== undefined) this.projectIndex.set(project);
    this.view.set(v);
    this.options.set(this.optionsFor(v));
    this.cursor.set(0);
    el.scrollTop = 0;
    afterNextRender(() => this.animateIn(), { injector: this.injector });
  }

  private animateIn() {
    const el = this.stage().nativeElement;
    gsap.set(el, { opacity: 1, y: 0 });
    const title = el.querySelector<HTMLElement>('[data-scramble]');
    if (title) this.scramble(title);
    const last = this.root().nativeElement.querySelector<HTMLElement>('.crumbs .last');
    if (last) { last.dataset['scramble'] = last.textContent ?? ''; this.scramble(last); }
    if (!REDUCED) {
      gsap.fromTo(
        el.querySelectorAll('[data-a]'),
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.045, ease: 'power3.out' },
      );
    }
    this.moving = false;
  }

  /** Revela el texto con un barrido de caracteres: un guiño a la terminal sin perder legibilidad. */
  private scramble(el: HTMLElement) {
    const text = el.dataset['scramble'] ?? '';
    if (REDUCED) { el.textContent = text; return; }
    const state = { p: 0 };
    gsap.to(state, {
      p: 1,
      duration: Math.min(0.9, 0.25 + text.length * 0.03),
      ease: 'power2.out',
      onUpdate: () => {
        const n = Math.floor(state.p * text.length);
        let out = text.slice(0, n);
        for (let i = n; i < Math.min(text.length, n + 4); i++) {
          out += text[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        el.textContent = out;
      },
      onComplete: () => { el.textContent = text; },
    });
  }

  private optionsFor(v: View): Option[] {
    const t = this.t();
    switch (v) {
      case 'lang':
        return [
          { label: 'Español', sub: 'Continuar en español', meta: 'ES', run: () => this.setLang('es') },
          { label: 'English', sub: 'Continue in English', meta: 'EN', run: () => this.setLang('en') },
        ];
      case 'main':
        return [
          { label: t.m.whoami, sub: t.desc.whoami, meta: this.metas()['whoami'], run: () => this.go('whoami') },
          { label: t.m.exp, sub: t.desc.exp, meta: this.metas()['exp'], run: () => this.go('exp') },
          { label: t.m.projects, sub: t.desc.projects, meta: this.metas()['projects'], run: () => this.go('projects') },
          { label: t.m.stack, sub: t.desc.stack, meta: this.metas()['stack'], run: () => this.go('stack') },
          { label: t.m.edu, sub: t.desc.edu, meta: this.metas()['edu'], run: () => this.go('edu') },
          { label: t.m.contact, sub: t.desc.contact, meta: this.metas()['contact'], run: () => this.go('contact') },
          { label: t.m.cv, kind: 'action', run: () => this.open(PROFILE.cv) },
          { label: t.m.lang, kind: 'action', run: () => this.setLang(this.lang() === 'es' ? 'en' : 'es') },
        ];
      case 'projects':
        return PROJECTS.map((p, i) => ({
          label: p.name,
          sub: p.summary[this.lang()],
          tags: p.stack,
          run: () => this.go('project', i),
        }));
      case 'project': {
        const p = this.project();
        const next = (this.projectIndex() + 1) % PROJECTS.length;
        const opts: Option[] = [];
        if (p.url) opts.push({ label: t.open, run: () => this.open(p.url!) });
        opts.push({ label: t.next, sub: PROJECTS[next].name, run: () => this.go('project', next) });
        return opts;
      }
      case 'contact': {
        const opts: Option[] = [
          { label: t.write, sub: PROFILE.email, run: () => this.open(`mailto:${PROFILE.email}`) },
          { label: t.copy, sub: PROFILE.email, run: () => this.copyEmail() },
          { label: t.m.cv, sub: 'PDF', run: () => this.open(PROFILE.cv) },
        ];
        if (PROFILE.github) opts.push({ label: 'GitHub', run: () => this.open(PROFILE.github) });
        if (PROFILE.linkedin) opts.push({ label: 'LinkedIn', run: () => this.open(PROFILE.linkedin) });
        return opts;
      }
      default:
        return [];
    }
  }

  /** Luz que sigue al puntero por el fondo. */
  onPointer(e: PointerEvent) {
    const el = this.root().nativeElement;
    el.style.setProperty('--mx', `${e.clientX}px`);
    el.style.setProperty('--my', `${e.clientY}px`);
  }

  private setLang(l: Lang) {
    this.lang.set(l);
    this.go('main');
  }

  private async copyEmail() {
    await navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    const t = this.t();
    this.options.update((opts) => opts.map((o) => (o.label === t.copy ? { ...o, sub: t.copied } : o)));
  }

  private open(url: string) {
    window.open(url, '_blank', 'noopener');
  }

  // ── encendido / apagado ─────────────────────────────────────
  private powerOn() {
    const first = !this.booted;
    this.booted = true;
    this.view.set(first ? 'lang' : 'main');
    this.options.set(this.optionsFor(this.view()));
    this.cursor.set(0);
    this.shown.set(true);
    this.moving = true;
    afterNextRender(
      () => {
        const el = this.root().nativeElement;
        gsap.killTweensOf(el);
        gsap.set(this.stage().nativeElement, { opacity: 0 });
        if (!REDUCED) {
          gsap.fromTo(
            el,
            { opacity: 0, scale: 1.08, filter: 'blur(12px)' },
            { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.1, ease: 'power3.out', clearProps: 'filter,transform' },
          );
        } else {
          gsap.set(el, { opacity: 1 });
        }
        gsap.delayedCall(REDUCED ? 0 : 0.35, () => this.animateIn());
      },
      { injector: this.injector },
    );
  }

  private async powerOff() {
    this.moving = true;
    this.shutdown.emit();
    const el = this.root().nativeElement;
    if (!REDUCED) {
      await gsap.to(el, { opacity: 0, scale: 1.08, filter: 'blur(12px)', duration: 0.75, ease: 'power2.in' });
    }
    this.shown.set(false);
    this.moving = false;
  }
}
