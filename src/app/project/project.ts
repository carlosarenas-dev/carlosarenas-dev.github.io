import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, signal, effect } from '@angular/core';
import gsap from 'gsap';
import { PROJECTS } from '../content';
import { fontsReady, projectImage } from '../gl/project-image';
import { ACCENT } from '../home/home';
import { REDUCED, Site } from '../site';
import { Icon } from '../ui/icon';

@Component({
  selector: 'app-project',
  imports: [Icon],
  templateUrl: './project.html',
  styleUrl: './project.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectComponent {
  /** viene de la ruta /proyecto/:id */
  readonly id = input.required<string>();
  readonly site = inject(Site);
  readonly t = this.site.t;
  readonly L = this.site.lang;

  readonly index = computed(() => Math.max(0, PROJECTS.findIndex((p) => p.id === this.id())));
  readonly p = computed(() => PROJECTS[this.index()]);
  readonly next = computed(() => PROJECTS[(this.index() + 1) % PROJECTS.length]);
  readonly img = signal('');
  private fonts = false;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private shown = '';

  constructor() {
    effect(() => {
      const p = this.p();
      this.site.setPage(`${p.name} · ${p.kind[this.L()]} · Carlos Arenas`, p.summary[this.L()], '/proyecto/' + p.id);
    });
    // al pasar al siguiente proyecto cambia la imagen
    effect(() => {
      const p = this.p();
      this.img.set(p.shot ?? (this.fonts ? projectImage(p.id, ACCENT) : ''));
    });
    // cada vez que se muestra un proyecto, sus cajas entran como en la portada
    const destroyRef = inject(DestroyRef);
    effect(() => {
      const id = this.p().id;
      if (!this.fonts || id === this.shown) return;
      this.shown = id;
      requestAnimationFrame(() => this.enter());
    });
    afterNextRender(async () => {
      await fontsReady();
      this.fonts = true;
      this.shown = this.p().id;
      this.img.set(this.p().shot ?? projectImage(this.p().id, ACCENT));
      this.enter();
    });
    destroyRef.onDestroy(() => gsap.killTweensOf(this.host.querySelectorAll('*')));
  }

  /** Las cajas se despegan del papel, la pestaña brota y la lista entra en cascada. */
  private enter() {
    if (REDUCED) return;
    const q = (s: string) => [...this.host.querySelectorAll<HTMLElement>(s)];
    const calm = q('.btn');
    calm.forEach((el) => (el.style.transition = 'none'));
    gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => calm.forEach((el) => (el.style.transition = '')) })
      .from(q('.box'), { x: 6, y: 6, '--lift': '0px', opacity: 0, duration: 0.55, stagger: 0.1 })
      .from(q('.tab'), { scaleY: 0, transformOrigin: '50% 100%', duration: 0.4, ease: 'back.out(3)', stagger: 0.1 }, '<0.15')
      .from(q('h1, .kind, .meta, .links'), { y: 14, opacity: 0, duration: 0.45, stagger: 0.06 }, '<0.05')
      .from(q('.detail li'), { x: -12, opacity: 0, duration: 0.4, stagger: 0.05 }, '<0.2')
      .from(q('.back, .next'), { opacity: 0, duration: 0.4 }, '<');
  }

  go(id: string) {
    this.site.go('/proyecto/' + id);
  }

  backToList() {
    this.site.pendingAnchor = 'proyectos';
    this.site.go('/');
  }
}
