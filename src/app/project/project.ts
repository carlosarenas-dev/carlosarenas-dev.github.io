import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, input, signal, untracked } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { PROJECTS } from '../content';
import { fontsReady, projectImage } from '../gl/project-image';
import { ACCENT } from '../home/home';
import { REDUCED, Site } from '../site';
import { MagneticDirective } from '../ui/magnetic';

@Component({
  selector: 'app-project',
  imports: [MagneticDirective],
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
  readonly total = PROJECTS.length;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private ctx?: gsap.Context;

  constructor() {
    effect(() => {
      this.id();
      untracked(() => this.ctx && requestAnimationFrame(() => this.animate()));
    });
    afterNextRender(async () => {
      await fontsReady();
      this.img.set(this.p().shot ?? projectImage(this.p().id, ACCENT));
      this.animate();
    });
    inject(DestroyRef).onDestroy(() => this.ctx?.revert());
  }

  private animate() {
    this.ctx?.revert();
    this.img.set(this.p().shot ?? projectImage(this.p().id, ACCENT));
    this.ctx = gsap.context(() => {
      if (REDUCED) return;
      const split = SplitText.create('.name', { type: 'chars', mask: 'chars' });
      gsap.from(split.chars, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.03, delay: 0.25 });
      gsap.from('.meta > *, .back', { y: 20, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.06, delay: 0.5 });
      gsap.from('.cover', { clipPath: 'inset(100% 0 0 0 round 28px)', duration: 1.4, ease: 'expo.inOut', delay: 0.4 });
      gsap.from('.cover img', { scale: 1.3, duration: 1.8, ease: 'expo.out', delay: 0.4 });
      gsap.to('.cover img', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.cover', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) =>
        gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }),
      );
    }, this.host.nativeElement);
    ScrollTrigger.refresh();
  }

  go(id: string) {
    this.site.go('/proyecto/' + id);
  }

  backToList() {
    this.site.pendingAnchor = 'proyectos';
    this.site.go('/');
  }
}
