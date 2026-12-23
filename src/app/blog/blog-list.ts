import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import gsap from 'gsap';
import { REDUCED, Site } from '../site';
import { Icon } from '../ui/icon';
import { BlogData, Post, Topic, longDate, monthName, shortDate } from './blog-data';

interface Month { key: string; posts: Post[] }
interface Year { year: string; months: Month[]; count: number }

/** Agrupa las entradas (ya ordenadas de la más nueva a la más antigua) por año y mes. */
function group(posts: Post[]): Year[] {
  const out: Year[] = [];
  for (const p of posts) {
    const y = p.date.slice(0, 4);
    const m = p.date.slice(0, 7);
    let year = out.at(-1);
    if (year?.year !== y) out.push((year = { year: y, months: [], count: 0 }));
    let month = year.months.at(-1);
    if (month?.key !== m) year.months.push((month = { key: m, posts: [] }));
    month.posts.push(p);
    year.count++;
  }
  return out;
}

@Component({
  selector: 'app-blog-list',
  imports: [Icon],
  template: `
    @let l = L();
    @let b = t().blog;
    <div class="page">
      <header class="box head">
        <span class="tab"><ui-icon name="book" />blog/</span>
        <div class="body">
          <h1>{{ b.title }}<em>.</em></h1>
          <p class="intro">{{ b.intro }}</p>
          <div class="topics" role="group" [attr.aria-label]="b.topicsLabel">
            @for (k of topics; track k) {
              <button type="button" class="btn sm" [class.on]="topic() === k" [attr.aria-pressed]="topic() === k" (click)="setTopic(k)">{{ b.topics[k] }} <span class="n">{{ count(k) }}</span></button>
            }
          </div>
        </div>
      </header>

      @if (loaded()) {
        @if (posts().length) {
          <div class="layout">
            <!-- línea de tiempo -->
            <section class="box timeline">
              <span class="tab"><ui-icon name="clock" />{{ b.timeline }}</span>
              <h2 class="sr-only">{{ b.timelineTitle }}</h2>
              <div class="body">
                @if (filter(); as f) {
                  <p class="filtering">
                    {{ b.showing }} <b>{{ label(f) }}</b>
                    <button type="button" class="btn sm" (click)="setFilter(null)"><ui-icon name="close" class="s" />{{ b.clear }}</button>
                  </p>
                }
                @for (y of shown(); track y.year) {
                  <div class="year">
                    <h3 class="yr"><span>{{ y.year }}</span></h3>
                    @for (m of y.months; track m.key) {
                      <div class="month">
                        <h4 class="mo">{{ month(m.key) }}</h4>
                        <ol class="entries">
                          @for (p of m.posts; track p.slug) {
                            <li>
                              <a class="entry" [href]="'/blog/' + p.slug" (click)="$event.preventDefault(); site.go('/blog/' + p.slug)">
                                <span class="day"><time [attr.datetime]="p.date">{{ short(p.date) }}</time></span>
                                <span class="txt">
                                  <span class="name">{{ p.title[l] }}</span>
                                  @if (p.summary[l]) {
                                    <span class="sum">{{ p.summary[l] }}</span>
                                  }
                                  <span class="min">{{ p.minutes }} {{ b.min }}</span>
                                </span>
                              </a>
                            </li>
                          }
                        </ol>
                      </div>
                    }
                  </div>
                }
              </div>
            </section>

            <aside class="side">
              <section class="box">
                <span class="tab"><ui-icon name="star" />{{ b.recentTab }}</span>
                <h2 class="sr-only">{{ b.recent }}</h2>
                <ol class="body recent">
                  @for (p of recent(); track p.slug) {
                    <li>
                      <a [href]="'/blog/' + p.slug" (click)="$event.preventDefault(); site.go('/blog/' + p.slug)">
                        <span class="rtxt">
                          <span class="rname">{{ p.title[l] }}</span>
                          <time [attr.datetime]="p.date">{{ long(p.date) }}</time>
                        </span>
                      </a>
                    </li>
                  }
                </ol>
              </section>

              <section class="box">
                <span class="tab"><ui-icon name="folder" />{{ b.archiveTab }}</span>
                <h2 class="sr-only">{{ b.archive }}</h2>
                <div class="body archive">
                  <button type="button" class="all" [class.on]="!filter()" (click)="setFilter(null)">{{ b.timelineTitle }} <span class="n">{{ inTopic().length }}</span></button>
                  @for (y of years(); track y.year) {
                    <div class="ay">
                      <button type="button" class="ayear" [class.on]="filter() === y.year" (click)="setFilter(y.year)">{{ y.year }} <span class="n">{{ y.count }}</span></button>
                      <div class="amonths">
                        @for (m of y.months; track m.key) {
                          <button type="button" class="chip amonth" [class.on]="filter() === m.key" (click)="setFilter(m.key)">{{ month(m.key) }} <span class="n">{{ m.posts.length }}</span></button>
                        }
                      </div>
                    </div>
                  }
                </div>
              </section>
            </aside>
          </div>
        } @else {
          <section class="box empty">
            <span class="tab"><ui-icon name="doc" />{{ b.soonTab }}</span>
            <div class="body"><p>{{ b.soon }}</p></div>
          </section>
        }
      }
    </div>
  `,
  styles: `
    :host { display: block; }
    .page { display: grid; gap: 48px; max-width: var(--max); margin: 0 auto; padding: calc(var(--nav-h) + 56px) var(--pad) 72px; }
    h1 { margin: 0; font: 600 clamp(44px, 6vw, 72px)/1.02 var(--sans); letter-spacing: -0.035em; }
    h1 em { font-style: normal; color: var(--accent); display: inline-block; }
    .intro { margin: 12px 0 0; font-size: 18px; color: var(--muted); }
    .topics { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; }
    .topics .on { background: var(--text); color: var(--paper); }
    .layout { display: grid; grid-template-columns: 1fr 340px; gap: 40px; align-items: start; }
    .side { position: sticky; top: calc(var(--nav-h) + 40px); display: grid; gap: 44px; }

    /* línea de tiempo: años y meses, una raya vertical y un cuadrado por entrada */
    .filtering { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin: 0 0 24px; font-size: 15px; color: var(--muted); }
    .filtering b { color: var(--text); font-weight: 600; text-transform: capitalize; }
    .yr { display: flex; align-items: center; gap: 14px; margin: 0 0 6px; font: 600 15px/1 var(--sans); font-variant-numeric: tabular-nums; }
    .yr span { padding: 7px 12px; border: var(--bw) solid var(--edge); background: var(--text); color: var(--paper); }
    .yr::after { content: ''; flex: 1; height: var(--bw); background: var(--edge); }
    .year + .year { margin-top: 36px; }
    .month { position: relative; padding-left: 28px; }
    .month::before { content: ''; position: absolute; left: 7px; top: 0; bottom: 0; width: var(--bw); background: var(--line); }
    .mo { position: relative; margin: 0; padding: 22px 0 10px; font: 600 14px/1 var(--sans); color: var(--muted); text-transform: capitalize; }
    .mo::before { content: ''; position: absolute; left: -26px; top: 21px; width: 12px; height: 12px; background: var(--paper); border: var(--bw) solid var(--edge); }
    .entries { margin: 0; padding: 0; list-style: none; display: grid; gap: 12px; }
    .entry { position: relative; display: grid; grid-template-columns: 56px 1fr; gap: 18px; align-items: center; padding: 18px 16px 18px 10px; background: var(--paper); border: var(--bw) solid var(--edge); box-shadow: 3px 3px 0 var(--shadow); transition: transform 0.25s var(--spring), box-shadow 0.25s, background-color 0.35s; }
    .entry::before { content: ''; position: absolute; left: -24px; top: 50%; width: 8px; height: 8px; margin-top: -4px; background: var(--accent); }
    .entry:hover { transform: translate(-2px, -3px); box-shadow: 6px 6px 0 var(--shadow); }
    .entry:hover .name { text-decoration: underline 2px var(--accent); text-underline-offset: 4px; }
    .day { font: 600 14px/1.2 var(--sans); text-align: center; text-transform: uppercase; font-variant-numeric: tabular-nums; }
    .txt { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
    .name { font: 600 19px/1.25 var(--sans); letter-spacing: -0.01em; text-wrap: balance; }
    .sum { font-size: 15px; line-height: 1.45; color: var(--muted); }
    .min { font-size: 13px; color: var(--muted); }

    /* recientes */
    .recent { margin: 0; list-style: none; display: grid; gap: 14px; padding-top: 36px; }
    .recent a { display: block; }
    .rtxt { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .rname { font: 600 15px/1.3 var(--sans); }
    .recent a:hover .rname { text-decoration: underline 2px var(--accent); text-underline-offset: 3px; }
    .rtxt time { font-size: 13px; color: var(--muted); }

    /* archivo */
    .archive { display: grid; gap: 14px; padding-top: 36px; }
    .all, .ayear { justify-self: start; display: inline-flex; align-items: center; gap: 8px; font: 600 15px/1 var(--sans); padding: 4px 0; }
    .all:hover, .ayear:hover { text-decoration: underline 2px var(--accent); text-underline-offset: 4px; }
    .all.on, .ayear.on { color: var(--accent); }
    .ay { display: grid; gap: 8px; padding-top: 12px; border-top: 1px solid var(--line); }
    .amonths { display: flex; flex-wrap: wrap; gap: 6px; }
    .amonth { gap: 6px; text-transform: capitalize; cursor: pointer; transition: background-color 0.2s, color 0.2s; }
    .amonth:hover { background: var(--soft); }
    .amonth.on { background: var(--text); border-color: var(--text); color: var(--paper); }
    .n { font-size: 12px; font-weight: 500; color: var(--muted); font-variant-numeric: tabular-nums; }
    .on .n { color: inherit; opacity: 0.7; }
    .empty p { margin: 0; color: var(--muted); }

    @media (max-width: 1000px) {
      .layout { grid-template-columns: 1fr; }
      .side { position: static; grid-template-columns: 1fr 1fr; gap: 40px 28px; }
    }
    @media (max-width: 640px) {
      .page { gap: 36px; padding-top: calc(var(--nav-h) + 36px); }
      .side { grid-template-columns: 1fr; }
      .side .box:first-child { display: none; } /* en móvil la línea de tiempo ya empieza por lo reciente */
      .entry { grid-template-columns: 1fr; gap: 6px; padding: 14px 16px; }
      .day { grid-column: 1 / -1; text-align: left; }
      .month { padding-left: 22px; }
      .entry::before { left: -19px; }
      .mo::before { left: -20px; }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlogListComponent {
  readonly site = inject(Site);
  readonly t = this.site.t;
  readonly L = this.site.lang;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly data = inject(BlogData);
  private readonly router = inject(Router);

  readonly posts = signal<Post[]>([]);
  readonly loaded = signal(false);
  readonly topics = ['trabajo', 'vida', 'todo'] as const;
  private readonly query = toSignal(inject(ActivatedRoute).queryParamMap, { initialValue: null });
  /** Tema en la URL: ?tema=vida o ?tema=todo; sin nada, el blog se abre en Trabajo. */
  readonly topic = computed<Topic | 'todo'>(() => {
    const k = this.query()?.get('tema');
    return k === 'vida' || k === 'todo' ? k : 'trabajo';
  });
  readonly inTopic = computed(() => {
    const k = this.topic();
    return k === 'todo' ? this.posts() : this.posts().filter((p) => p.topic === k);
  });
  readonly years = computed(() => group(this.inTopic()));
  readonly recent = computed(() => this.inTopic().slice(0, 3));
  /** Filtro del archivo en la URL: ?ver=2026 o ?ver=2026-09 */
  readonly filter = computed(() => this.query()?.get('ver') ?? null);
  readonly shown = computed(() => {
    const f = this.filter();
    return f ? group(this.inTopic().filter((p) => p.date.startsWith(f))) : this.years();
  });
  private first = true;

  constructor() {
    effect(() => this.site.setPage(this.t().blog.pageTitle, this.t().blog.intro, '/blog'));
    this.data.posts().then((p) => {
      this.posts.set(p);
      this.loaded.set(true);
      requestAnimationFrame(() => this.enter());
    });
    // al cambiar el filtro, las entradas vuelven a entrar
    effect(() => {
      this.filter();
      this.topic();
      if (this.first || REDUCED) return;
      requestAnimationFrame(() => {
        const rows = [...this.host.querySelectorAll<HTMLElement>('.timeline .yr, .timeline .mo, .entry')];
        this.calm(rows);
        gsap.from(rows, { y: 12, opacity: 0, duration: 0.35, stagger: 0.03, ease: 'power2.out', onComplete: () => this.restore(rows) });
      });
    });
  }

  setFilter(f: string | null) {
    this.router.navigate([], { queryParams: { ver: f }, queryParamsHandling: 'merge', replaceUrl: true });
  }

  /** Cambiar de tema quita el filtro de fecha: ese mes puede no tener nada del otro tema. */
  setTopic(k: Topic | 'todo') {
    this.router.navigate([], { queryParams: { tema: k === 'trabajo' ? null : k }, replaceUrl: true });
  }
  count(k: Topic | 'todo') {
    return k === 'todo' ? this.posts().length : this.posts().filter((p) => p.topic === k).length;
  }

  label(f: string) {
    return f.length === 4 ? f : `${this.month(f)} ${f.slice(0, 4)}`;
  }
  month(ym: string) {
    return monthName(ym, this.L());
  }
  short(iso: string) {
    return shortDate(iso, this.L());
  }
  long(iso: string) {
    return longDate(iso, this.L());
  }

  private calm(els: HTMLElement[]) {
    els.forEach((el) => (el.style.transition = 'none'));
  }
  private restore(els: HTMLElement[]) {
    els.forEach((el) => (el.style.transition = ''));
  }

  /** Mismo lenguaje que la portada: las cajas se despegan del papel. */
  private enter() {
    this.first = false;
    if (REDUCED) return;
    const q = (s: string) => [...this.host.querySelectorAll<HTMLElement>(s)];
    const rows = q('.entry, .recent a');
    this.calm(rows);
    gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => this.restore(rows) })
      .from(q('.box'), { x: 6, y: 6, '--lift': '0px', opacity: 0, duration: 0.55, stagger: 0.08 })
      .from(q('.tab'), { scaleY: 0, transformOrigin: '50% 100%', duration: 0.4, ease: 'back.out(3)', stagger: 0.08 }, '<0.15')
      .from(q('h1 em'), { y: -50, opacity: 0, duration: 0.7, ease: 'bounce.out' }, '<0.1')
      .from(q('.yr, .mo'), { x: -14, opacity: 0, duration: 0.4, stagger: 0.05 }, '<0.1')
      .from(q('.entry'), { x: -20, opacity: 0, duration: 0.5, stagger: 0.06 }, '<0.1')
      .from(q('.recent li, .ay, .all'), { y: 10, opacity: 0, duration: 0.4, stagger: 0.05 }, '<');
  }
}
