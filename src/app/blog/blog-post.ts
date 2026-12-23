import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, effect, inject, input, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import gsap from 'gsap';
import { NotFoundComponent } from '../not-found/not-found';
import { REDUCED, Site } from '../site';
import { Icon } from '../ui/icon';
import { BlogData, Post, longDate } from './blog-data';

@Component({
  selector: 'app-blog-post',
  imports: [Icon, NotFoundComponent],
  template: `
    @let l = L();
    @let b = t().blog;
    @if (missing()) {
      <app-not-found />
    } @else if (post(); as p) {
      <article class="page">
        <a class="btn sm back" href="/blog" (click)="$event.preventDefault(); site.go('/blog')"><ui-icon name="back" class="s" />{{ b.all }}</a>

        <header class="box head">
          <span class="tab"><ui-icon name="doc" />blog/{{ p.slug }}.md</span>
          <div class="body">
            <p class="meta">
              <time [attr.datetime]="p.date">{{ date(p.date) }}</time>
              <span>{{ p.minutes }} {{ b.min }}</span>
            </p>
            <h1>{{ p.title[l] }}</h1>
            @if (p.summary[l]) {
              <p class="sum">{{ p.summary[l] }}</p>
            }
            @if (l === 'en' && !p.en) {
              <p class="note">{{ b.onlyEs }}</p>
            }
          </div>
        </header>

        @if (p.cover && !inBody()) {
          <div class="box cover">
            <img [src]="p.cover.src" [alt]="p.title[l]" [width]="p.cover.w" [height]="p.cover.h" fetchpriority="high" />
          </div>
        }

        <div class="layout">
          <div class="box text">
            <div class="body prose" [innerHTML]="html()"></div>
          </div>

          <aside class="side">
            @if (p.toc[l].length) {
              <nav class="box" [attr.aria-label]="b.tocTitle">
                <span class="tab"><ui-icon name="doc" />{{ b.tocTab }}</span>
                <ol class="body toc">
                  @for (h of p.toc[l]; track h.id) {
                    <li [class.on]="active() === h.id">
                      <a [href]="'/blog/' + p.slug + '#' + h.id" (click)="$event.preventDefault(); jump(h.id)">{{ h.text }}</a>
                    </li>
                  }
                </ol>
              </nav>
            }
            @if (others().length) {
              <section class="box">
                <span class="tab"><ui-icon name="star" />{{ b.recentTab }}</span>
                <h2 class="sr-only">{{ b.recent }}</h2>
                <ol class="body recent">
                  @for (o of others(); track o.slug) {
                    <li>
                      <a [href]="'/blog/' + o.slug" (click)="$event.preventDefault(); site.go('/blog/' + o.slug)">
                        <span class="rname">{{ o.title[l] }}</span>
                        <time [attr.datetime]="o.date">{{ date(o.date) }}</time>
                      </a>
                    </li>
                  }
                </ol>
              </section>
            }
          </aside>
        </div>

      </article>
    }
  `,
  styles: `
    :host { display: block; }
    .layout { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 36px; align-items: start; }
    .side { position: sticky; top: calc(var(--nav-h) + 40px); display: grid; gap: 40px; }
    .toc, .recent { margin: 0; list-style: none; display: grid; gap: 4px; padding-top: 36px; }
    .toc { counter-reset: t; }
    .toc li { counter-increment: t; }
    .toc a { position: relative; display: block; padding: 6px 0 6px 30px; font-size: 15px; line-height: 1.35; color: var(--muted); transition: color 0.2s; }
    .toc a::before { content: counter(t, decimal-leading-zero); position: absolute; left: 0; top: 7px; font: 600 12px/1.4 var(--sans); font-variant-numeric: tabular-nums; }
    .toc a:hover { color: var(--text); }
    .toc li.on a { color: var(--text); font-weight: 600; }
    .toc li.on a::before { color: var(--accent); }
    .recent { gap: 14px; }
    .recent a { display: flex; flex-direction: column; gap: 2px; }
    .rname { font: 600 15px/1.3 var(--sans); }
    .recent a:hover .rname { text-decoration: underline 2px var(--accent); text-underline-offset: 3px; }
    .recent time { font-size: 13px; color: var(--muted); }
    .page { display: grid; gap: 40px; max-width: 1180px; margin: 0 auto; padding: calc(var(--nav-h) + 48px) var(--pad) 72px; }
    .back { justify-self: start; }
    .meta { display: flex; gap: 14px; margin: 0 0 14px; font-size: 14px; color: var(--muted); }
    h1 { margin: 0; font: 600 clamp(36px, 5vw, 60px)/1.05 var(--sans); letter-spacing: -0.035em; text-wrap: balance; }
    .sum { margin: 14px 0 0; font-size: 20px; line-height: 1.5; color: var(--muted); }
    .note { margin: 18px 0 0; display: inline-block; padding: 6px 10px; border: 1.5px dashed var(--edge); font-size: 14px; }
    .cover { overflow: hidden; }
    .cover img { width: 100%; height: auto; }
    .text > .body { padding-top: 40px; }
    .k { font-size: 13px; font-weight: 500; color: var(--muted); }
    .nn { display: flex; align-items: center; gap: 10px; font-size: 18px; line-height: 1.3; }

    /* el texto de la entrada (HTML generado desde Markdown) */
    .prose { font-size: 18px; line-height: 1.8; }
    .prose ::ng-deep > :first-child { margin-top: 0; }
    .prose ::ng-deep p { margin: 0 0 1.3em; }
    .prose ::ng-deep h2 { margin: 2.2em 0 0.7em; font: 600 28px/1.2 var(--sans); letter-spacing: -0.02em; }
    .prose ::ng-deep h3 { margin: 1.6em 0 0.5em; font: 600 21px/1.3 var(--sans); }
    .prose ::ng-deep strong { font-weight: 600; background: linear-gradient(color-mix(in srgb, var(--accent) 22%, transparent), color-mix(in srgb, var(--accent) 22%, transparent)) no-repeat 0 88% / 100% 42%; }
    .prose ::ng-deep a { text-decoration: underline 2px var(--accent); text-underline-offset: 4px; }
    .prose ::ng-deep ul, .prose ::ng-deep ol { margin: 0 0 1.2em; padding-left: 1.3em; }
    .prose ::ng-deep li { margin: 0.3em 0; }
    .prose ::ng-deep ul li::marker { color: var(--accent); }
    .prose ::ng-deep blockquote { margin: 1.6em 0; padding: 4px 0 4px 20px; border-left: 4px solid var(--accent); font-size: 21px; font-weight: 500; }
    .prose ::ng-deep blockquote p { margin: 0; }
    .prose ::ng-deep img { display: block; width: 100%; height: auto; margin: 1.6em 0; border: var(--bw) solid var(--edge); box-shadow: 4px 4px 0 var(--shadow); }
    .prose ::ng-deep figure { margin: 1.8em 0; }
    .prose ::ng-deep figure img { margin: 0; }
    .prose ::ng-deep video { display: block; width: 100%; height: auto; background: #000; border: var(--bw) solid var(--edge); box-shadow: 4px 4px 0 var(--shadow); }
    /* foto vertical con su texto al lado; el texto queda centrado respecto a la foto */
    .prose ::ng-deep .split { display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr); gap: 40px; align-items: center; margin: 2.2em 0; }
    .prose ::ng-deep .split.left { grid-template-columns: minmax(0, 1fr) minmax(0, 0.8fr); }
    .prose ::ng-deep .split.left figure { order: 2; }
    .prose ::ng-deep .split figure { margin: 0; }
    .prose ::ng-deep .split-text > :last-child { margin-bottom: 0; }
    .prose ::ng-deep > figure.tall { width: 56%; margin-inline: auto; }
    /* fotos medio giradas, como impresas y dejadas sobre la página; se enderezan al pasar el mouse */
    .prose ::ng-deep figure { transition: rotate 0.35s var(--spring), translate 0.35s var(--spring); }
    .prose ::ng-deep .split.right figure { rotate: 2.5deg; }
    .prose ::ng-deep .split.left figure { rotate: -2.5deg; }
    .prose ::ng-deep > figure { rotate: -1deg; }
    .prose ::ng-deep .gallery figure:nth-child(odd) { rotate: -2.5deg; }
    .prose ::ng-deep .gallery figure:nth-child(even) { rotate: 2deg; translate: 0 18px; }
    .prose ::ng-deep figure:hover { rotate: 0deg; translate: 0 0; }
    .prose ::ng-deep .gallery { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 28px; margin: 1.8em 0; align-items: start; }
    .prose ::ng-deep .gallery figure { margin: 0; max-width: none; }
    .prose ::ng-deep .gallery img { aspect-ratio: 3 / 4; object-fit: cover; }
    .prose ::ng-deep figcaption { margin-top: 12px; font-size: 14px; line-height: 1.4; color: var(--muted); }
    .prose ::ng-deep hr { margin: 2.4em 0; border: 0; border-top: var(--bw) dashed var(--line); }
    .prose ::ng-deep code { font-size: 0.9em; padding: 1px 5px; background: var(--soft); border: 1px solid var(--line); }
    .prose ::ng-deep pre { overflow-x: auto; padding: 16px; background: var(--soft); border: var(--bw) solid var(--edge); }
    .prose ::ng-deep pre code { padding: 0; border: 0; background: none; }
    @media (max-width: 1000px) {
      .layout { grid-template-columns: 1fr; }
      .side { position: static; order: -1; }
      .side .box:not(nav) { display: none; }
    }
    @media (max-width: 640px) {
      .prose { font-size: 17px; }
      .prose ::ng-deep .gallery { gap: 10px; }
      .prose ::ng-deep .gallery[style*="--n:3"] { grid-template-columns: 1fr 1fr; }
      .prose ::ng-deep .split, .prose ::ng-deep .split.left { grid-template-columns: 1fr; gap: 20px; }
      .prose ::ng-deep .split.left figure { order: 0; }
      .prose ::ng-deep .split figure, .prose ::ng-deep > figure.tall { width: 82%; margin-inline: auto; }
      .prose ::ng-deep .gallery figcaption { font-size: 12px; }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlogPostComponent {
  /** viene de la ruta /blog/:slug */
  readonly slug = input.required<string>();
  readonly site = inject(Site);
  readonly t = this.site.t;
  readonly L = this.site.lang;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly data = inject(BlogData);
  private readonly sanitizer = inject(DomSanitizer);

  private readonly all = signal<Post[] | null>(null);
  private readonly i = computed(() => this.all()?.findIndex((p) => p.slug === this.slug()) ?? -1);
  readonly post = computed(() => this.all()?.[this.i()] ?? null);
  readonly missing = computed(() => this.all() !== null && this.i() < 0);
  readonly html = signal<SafeHtml>('');
  /** La portada ya aparece dentro del texto: no repetirla arriba. */
  readonly inBody = signal(false);
  /** Otras entradas recientes (sin la actual). */
  readonly others = computed(() => (this.all() ?? []).filter((p) => p.slug !== this.slug() && p.topic === this.post()?.topic).slice(0, 3));
  /** El subtítulo que se está leyendo (se resalta en el índice). */
  readonly active = signal('');
  private spy?: IntersectionObserver;
  private shown = '';

  constructor() {
    inject(DestroyRef).onDestroy(() => this.spy?.disconnect());
    this.data.posts().then((p) => this.all.set(p));
    // título, descripción y foto para buscadores y vistas previas al compartir
    effect(() => {
      const p = this.post();
      const l = this.L();
      if (p) this.site.setPage(`${p.title[l]} · Blog · Carlos Arenas`, p.summary[l] || p.title[l], '/blog/' + p.slug, true, p.cover?.src);
    });
    // el HTML de la entrada (es el que genera scripts/blog.mjs desde nuestros propios archivos)
    effect(() => {
      const p = this.post();
      const l = this.L();
      if (!p) return;
      this.data.body(p.slug, l, p.en).then((h) => {
        this.inBody.set(!!this.post()?.cover && h.includes(this.post()!.cover!.src));
        this.html.set(this.sanitizer.bypassSecurityTrustHtml(h));
        requestAnimationFrame(() => this.watch());
        if (this.shown !== p.slug) {
          this.shown = p.slug;
          requestAnimationFrame(() => this.enter());
        }
      });
    });
  }

  /** Ir a un subtítulo dejando sitio para la barra superior. */
  jump(id: string) {
    this.site.scrollTo(id, false, -(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) + 24));
    history.replaceState(null, '', '#' + id);
  }

  /** Resalta en el índice el subtítulo que está a la vista. */
  private watch() {
    this.spy?.disconnect();
    const hs = [...this.host.querySelectorAll<HTMLElement>('.prose h2[id]')];
    if (!hs.length) return;
    this.active.set(hs[0].id);
    this.spy = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) this.active.set(e.target.id);
      },
      { rootMargin: '-20% 0px -70% 0px' },
    );
    hs.forEach((h) => this.spy!.observe(h));
  }

  date(iso: string) {
    return longDate(iso, this.L());
  }

  private enter() {
    if (REDUCED) return;
    const q = (s: string) => [...this.host.querySelectorAll<HTMLElement>(s)];
    const btns = q('.btn');
    btns.forEach((el) => (el.style.transition = 'none'));
    gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => btns.forEach((el) => (el.style.transition = '')) })
      .from(q('.box'), { x: 6, y: 6, '--lift': '0px', opacity: 0, duration: 0.55, stagger: 0.1 })
      .from(q('.tab'), { scaleY: 0, transformOrigin: '50% 100%', duration: 0.4, ease: 'back.out(3)' }, '<0.15')
      .from(q('.meta, h1, .sum, .note'), { y: 14, opacity: 0, duration: 0.45, stagger: 0.06 }, '<0.05')
      .from(btns, { opacity: 0, duration: 0.4 }, '<0.2');
  }
}
