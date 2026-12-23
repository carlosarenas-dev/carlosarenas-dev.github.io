import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, signal } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { AREAS, Area, EXPERIENCE, HERO, KEY_FACTS, NOW, PATH, PROFILE, PROJECTS, SERVICES, SKILLS, SOFT_SKILLS, STATEMENT, STEPS } from '../content';
import { fontsReady, projectImage } from '../gl/project-image';
import { REDUCED, Site } from '../site';
import { DogComponent } from '../ui/dog';
import { Icon } from '../ui/icon';

export const ACCENT = '#c8102e';
const LEVEL_RANK = { advanced: 0, intermediate: 1, basic: 2 } as const;

@Component({
  selector: 'app-home',
  imports: [Icon, DogComponent],
  templateUrl: './home.html',
  styleUrl: './home.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  readonly site = inject(Site);
  readonly t = this.site.t;
  readonly L = this.site.lang;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly profile = PROFILE;
  readonly hero = HERO;
  readonly now = NOW;
  readonly keyFacts = KEY_FACTS;
  readonly statement = STATEMENT;
  readonly path = PATH;
  readonly experience = EXPERIENCE;
  readonly projects = PROJECTS;
  /** En la portada, los que tienen captura real. */
  readonly featured = PROJECTS.filter((p) => p.shot).slice(0, 2);
  /** Técnicas agrupadas por área; dentro, las de uso diario primero. */
  readonly groups = (Object.keys(AREAS) as Area[]).map((id) => ({
    id,
    name: AREAS[id],
    skills: SKILLS.filter((s) => s.area === id && s.level !== 'advanced').sort((a, b) => LEVEL_RANK[a.level] - LEVEL_RANK[b.level]),
  }));
  /** Lo que uso a diario, con contexto. */
  readonly daily = SKILLS.filter((s) => s.level === 'advanced');
  readonly softSkills = SOFT_SKILLS;
  readonly services = SERVICES;
  readonly steps = STEPS;
  readonly encode = encodeURIComponent;
  /** La historia de «Sobre mí»: lo que va entre ** se resalta. */
  readonly bio = computed(() =>
    PROFILE.bio[this.L()].map((p) => p.split('**').map((text, i) => ({ text, hi: i % 2 === 1 }))),
  );

  private ready = false;
  readonly openJob = signal(0);
  readonly copied = signal(false);
  readonly images = signal<Record<string, string>>(Object.fromEntries(PROJECTS.filter((p) => p.shot).map((p) => [p.id, p.shot!])));

  constructor() {
    const destroyRef = inject(DestroyRef);
    effect(() => this.site.setPage(this.t().pageTitle, this.t().pageDesc, '/'));
    // al cambiar de idioma cambian los altos: se vuelve a ajustar
    effect(() => {
      this.L();
      if (this.ready) requestAnimationFrame(() => requestAnimationFrame(() => this.fit()));
    });
    afterNextRender(async () => {
      this.site.consumeAnchor();
      // scroll por secciones: una parada por sección (y otra al final de las más altas que la pantalla)
      const off = this.site.enableSnap(() => this.stops());
      destroyRef.onDestroy(off);
      await fontsReady();
      this.ready = true;
      this.fit();
      let raf = 0;
      const onResize = () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => this.fit());
      };
      addEventListener('resize', onResize);
      destroyRef.onDestroy(() => removeEventListener('resize', onResize));
      const ctx = this.animate();
      destroyRef.onDestroy(() => ctx?.revert());
      // los proyectos sin captura llevan una portada dibujada con canvas
      this.images.set(Object.fromEntries(PROJECTS.map((p) => [p.id, p.shot ?? projectImage(p.id, ACCENT)])));
    });
  }

  /** Cada sección debe caber entera en la pantalla (bajo la barra) para quedar centrada con un solo gesto:
   *  si su contenido es más alto, se reduce un poco con `zoom` (como mucho al 72 %). */
  private fit() {
    const wraps = [...this.host.querySelectorAll<HTMLElement>('.sec > .wrap')];
    const mobile = innerWidth <= 760;
    const sec = this.host.querySelector<HTMLElement>('.sec');
    const pad = sec ? parseFloat(getComputedStyle(sec).paddingTop) + parseFloat(getComputedStyle(sec).paddingBottom) : 120;
    const avail = innerHeight - pad;
    wraps.forEach((w) => (w.style.zoom = ''));
    this.lockJobs();
    for (const w of wraps) {
      if (mobile) continue;
      const h = w.offsetHeight;
      if (h > avail) w.style.zoom = String(Math.max(0.72, Math.floor((avail / h) * 1000) / 1000));
    }
    ScrollTrigger.refresh();
  }

  /** La lista de experiencia reserva el alto de la experiencia más larga abierta:
   *  al abrir otra, la caja no crece ni encoge. */
  private lockJobs() {
    const jobs = this.host.querySelector<HTMLElement>('.jobs');
    if (!jobs) return;
    jobs.style.minHeight = '';
    const bodies = [...jobs.querySelectorAll<HTMLElement>('.job-body')];
    const open = bodies.find((b) => b.closest('.job')?.classList.contains('open'));
    const base = jobs.offsetHeight - (open?.offsetHeight ?? 0);
    const tallest = Math.max(0, ...bodies.map((b) => b.scrollHeight));
    jobs.style.minHeight = base + tallest + 'px';
  }

  private stops(): number[] {
    const out: number[] = [];
    for (const s of this.host.querySelectorAll<HTMLElement>('.sec')) {
      const top = s.getBoundingClientRect().top + window.scrollY;
      out.push(top);
      const extra = s.offsetHeight - innerHeight;
      if (extra > 8) out.push(top + extra);
    }
    return out;
  }

  /** Animaciones con el lenguaje de la página: las cajas se despegan del papel y su sombra dura crece. */
  private animate() {
    if (REDUCED) return null;
    return gsap.context(() => {
      const q = (sel: string, root: ParentNode = this.host) => [...root.querySelectorAll<HTMLElement>(sel)];
      // tarjetas y botones tienen transición CSS de transform (hover): se apaga mientras anima GSAP
      const calm = q('.card, .btn, .job-head');
      calm.forEach((el) => (el.style.transition = 'none'));
      const restore = (els: HTMLElement[]) => els.forEach((el) => (el.style.transition = ''));

      // portada: título letra a letra, el punto cae, las cajas aterrizan
      const split = SplitText.create(q('.title')[0], { type: 'chars', mask: 'chars' });
      const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
      intro
        .from(q('#inicio .box'), { x: 6, y: 6, '--lift': '0px', opacity: 0, duration: 0.6, stagger: 0.12 })
        .from(q('#inicio .tab'), { scaleY: 0, transformOrigin: '50% 100%', duration: 0.4, ease: 'back.out(3)', stagger: 0.12 }, '<0.2')
        .from(split.chars.filter((c) => c.textContent !== '.'), { yPercent: 110, duration: 0.7, stagger: 0.025 }, 0.25)
        .from(q('.title em'), { y: -60, opacity: 0, duration: 0.7, ease: 'bounce.out' }, '>-0.3')
        .from(q('#inicio .role, #inicio .lede, #inicio .cta .btn'), { y: 14, opacity: 0, duration: 0.5, stagger: 0.07 }, 0.5)
        .from(q('#inicio .now dt, #inicio .now dd'), { x: -10, opacity: 0, duration: 0.4, stagger: 0.04 }, 0.6)
        .from(q('#inicio .card'), { y: 20, rotate: (i) => (i % 2 ? 2 : -2), opacity: 0, duration: 0.6, ease: 'back.out(1.6)', stagger: 0.1 }, 0.75)
        .fromTo(q('#inicio mark'), { '--hl': '0%' }, { '--hl': '100%', duration: 0.9, ease: 'power2.inOut' }, 1)
        .call(() => restore(q('.card, .btn', q('#inicio')[0])));

      // el resto de secciones, al entrar en pantalla
      for (const sec of q('.sec:not(#inicio)')) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: sec, start: 'top 65%', once: true } });
        tl.from(q('.box', sec), { x: 6, y: 6, '--lift': '0px', opacity: 0, duration: 0.6 })
          .from(q('.tab', sec), { scaleY: 0, transformOrigin: '50% 100%', duration: 0.4, ease: 'back.out(3)' }, '<0.15');
        tl.eventCallback('onComplete', () => restore(q('.card, .btn, .job-head', sec)));
        const items = q('.statement, .story p, .path li, .job, .card, .daily li, .area, .softs li, .offers li, .steps li, .contact h2, .status, .contact .btn', sec);
        if (items.length) tl.from(items, { y: 18, opacity: 0, duration: 0.5, stagger: { each: 0.05, amount: 0.6 } }, '<0.1');
        const line = q('.path ol', sec)[0];
        if (line) tl.fromTo(line, { '--grow': 0 }, { '--grow': 1, duration: 0.8 }, '<');
        const chips = q('.area .chip', sec);
        if (chips.length) tl.from(chips, { scale: 0.6, opacity: 0, duration: 0.35, ease: 'back.out(2.5)', stagger: { each: 0.015, amount: 0.5 } }, '<0.2');
        const marks = q('mark', sec);
        if (marks.length) tl.fromTo(marks, { '--hl': '0%' }, { '--hl': '100%', duration: 0.8, ease: 'power2.inOut', stagger: 0.25 }, '<0.3');
      }
    }, this.host);
  }

  /** Abre una experiencia y cierra la anterior, animando la altura. */
  toggleJob(i: number) {
    const prev = this.openJob();
    const next = prev === i ? -1 : i;
    const body = (n: number) => this.host.querySelector<HTMLElement>(`[data-job="${n}"]`);
    const dur = REDUCED ? 0 : 0.45;
    const prevEl = prev >= 0 ? body(prev) : null;
    const nextEl = next >= 0 ? body(next) : null;
    if (prevEl) gsap.fromTo(prevEl, { height: prevEl.offsetHeight }, { height: 0, duration: dur, ease: 'power3.inOut', clearProps: 'height'});
    if (nextEl) {
      gsap.fromTo(nextEl, { height: 0 }, { height: 'auto', duration: dur, ease: 'power3.inOut', clearProps: 'height', });
      gsap.from(nextEl.querySelectorAll('li'), { x: -12, opacity: 0, duration: dur * 0.8, stagger: 0.04, delay: dur * 0.3 });
    }
    this.openJob.set(next);
  }

  projectName(id: string) {
    return PROJECTS.find((p) => p.id === id)?.name;
  }

  open(id: string) {
    this.site.go('/proyecto/' + id);
  }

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
