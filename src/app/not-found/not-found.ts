import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { Site } from '../site';
import { Icon } from '../ui/icon';

@Component({
  selector: 'app-not-found',
  imports: [Icon],
  template: `
    @let lost = t().lost;
    <section class="page">
      <article class="box">
        <span class="tab"><ui-icon name="doc" />{{ lost.tab }}</span>
        <div class="body">
          <h1>{{ lost.title }}<em>.</em></h1>
          <p>{{ lost.text }}</p>
          <a class="btn main" href="/" (click)="$event.preventDefault(); site.go('/')"><ui-icon name="back" />{{ lost.home }}</a>
        </div>
      </article>
    </section>
  `,
  styles: `
    :host { display: block; }
    .page { max-width: 820px; margin: 0 auto; padding: 160px var(--pad) 96px; }
    h1 { margin: 0; font: 600 clamp(36px, 5vw, 56px)/1.05 var(--sans); letter-spacing: -0.035em; text-wrap: balance; }
    h1 em { font-style: normal; color: var(--accent); }
    p { margin: 16px 0 28px; max-width: 46ch; color: var(--muted); }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundComponent {
  readonly site = inject(Site);
  readonly t = this.site.t;

  constructor() {
    effect(() => this.site.setPage(this.t().lost.title + ' · Carlos Arenas', this.t().lost.text, location.pathname, false));
  }
}
