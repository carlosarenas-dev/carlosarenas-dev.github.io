import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import gsap from 'gsap';
import { PROFILE } from './content';
import { REDUCED, Site } from './site';
import { MagneticDirective } from './ui/magnetic';

type NavId = 'about' | 'exp' | 'projects' | 'stack' | 'contact';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MagneticDirective],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly site = inject(Site);
  readonly t = this.site.t;
  readonly name = PROFILE.name;
  readonly links: { id: NavId; anchor: string }[] = [
    { id: 'about', anchor: 'sobre' },
    { id: 'exp', anchor: 'experiencia' },
    { id: 'projects', anchor: 'proyectos' },
    { id: 'stack', anchor: 'stack' },
    { id: 'contact', anchor: 'contacto' },
  ];
  readonly menu = signal(false);
  readonly hidden = signal(false);

  private readonly curtain = viewChild.required<ElementRef<HTMLElement>>('curtain');
  private readonly overlay = viewChild.required<ElementRef<HTMLElement>>('overlay');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.site.initScroll(this.curtain().nativeElement);
      // la barra se esconde al bajar y reaparece al subir
      let last = 0;
      const onScroll = () => {
        const y = window.scrollY;
        this.hidden.set(y > 120 && y > last && !this.menu());
        last = y;
      };
      addEventListener('scroll', onScroll, { passive: true });
      destroyRef.onDestroy(() => removeEventListener('scroll', onScroll));
    });
  }

  nav(anchor: string) {
    if (this.menu()) this.toggleMenu();
    this.site.section(anchor);
  }

  home() {
    if (this.menu()) this.toggleMenu();
    this.site.section('inicio');
  }

  toggleMenu() {
    const open = !this.menu();
    this.menu.set(open);
    const el = this.overlay().nativeElement;
    if (open) {
      gsap.set(el, { display: 'flex' });
      gsap.fromTo(el, { clipPath: 'circle(0% at 100% 0%)' }, { clipPath: 'circle(150% at 100% 0%)', duration: REDUCED ? 0.01 : 0.8, ease: 'power3.inOut' });
      gsap.from(el.querySelectorAll('button'), { yPercent: 60, opacity: 0, stagger: 0.05, duration: 0.7, ease: 'expo.out', delay: 0.25 });
    } else {
      gsap.to(el, { clipPath: 'circle(0% at 100% 0%)', duration: REDUCED ? 0.01 : 0.6, ease: 'power3.inOut', onComplete: () => gsap.set(el, { display: 'none' }) });
    }
  }
}
