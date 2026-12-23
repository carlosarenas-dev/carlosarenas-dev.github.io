import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { Site } from './site';
import { Icon } from './ui/icon';

type NavId = 'about' | 'exp' | 'projects' | 'services' | 'stack' | 'contact';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Icon],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly site = inject(Site);
  readonly t = this.site.t;
  readonly links: { id: NavId; anchor: string }[] = [
    { id: 'about', anchor: 'sobre' },
    { id: 'exp', anchor: 'experiencia' },
    { id: 'projects', anchor: 'proyectos' },
    { id: 'services', anchor: 'servicios' },
    { id: 'stack', anchor: 'stack' },
    { id: 'contact', anchor: 'contacto' },
  ];
  readonly menu = signal(false);
  private readonly router = inject(Router);
  /** Estamos dentro del blog (resalta su pestaña). */
  readonly inBlog = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => (e as NavigationEnd).urlAfterRedirects.startsWith('/blog')),
    ),
    { initialValue: false },
  );

  private readonly curtain = viewChild.required<ElementRef<HTMLElement>>('curtain');

  constructor() {
    afterNextRender(() => {
      this.site.initScroll(this.curtain().nativeElement);
    });
  }

  nav(anchor: string) {
    this.menu.set(false);
    this.site.section(anchor);
  }

  /** Teclado: salta la barra y lleva el foco al contenido. */
  skip() {
    document.getElementById('contenido')?.focus();
  }

  toBlog() {
    this.menu.set(false);
    this.site.go('/blog');
  }

  home() {
    this.menu.set(false);
    this.site.section('inicio');
  }
}
