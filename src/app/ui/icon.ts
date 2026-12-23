import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Círculo y rectángulo redondeado como trazos de path. */
const circ = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const rect = (x: number, y: number, w: number, h: number, r = 2) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;

/** Iconos de línea, 24×24, trazo de 1.75. `fill`: partes rellenas (opcional). */
const ICONS = {
  download: { d: 'M12 4v11M7 10l5 5 5-5M4 20h16' },
  mail: { d: rect(3, 5, 18, 14) + 'M3.5 7l8.5 6 8.5-6' },
  code: { d: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16' },
  doc: { d: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6' },
  clock: { d: circ(12, 12, 9) + 'M12 7v5l3 2' },
  folder: { d: 'M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z' },
  case: { d: rect(3, 7, 18, 13) + 'M9 7V5h6v2M3 13h18' },
  card: { d: rect(3, 5, 18, 14) + 'M3 10h18M7 15h4' },
  keys: { d: rect(2, 6, 20, 12) + 'M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10' },
  book: { d: 'M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z' },
  heart: { d: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z' },
  moon: { d: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z' },
  sun: { d: circ(12, 12, 4) + 'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4' },
  globe: { d: circ(12, 12, 9) + 'M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18' },
  user: { d: circ(12, 8, 4) + 'M4 21a8 8 0 0 1 16 0' },
  tools: { d: 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1' + circ(15, 6, 2) + circ(9, 12, 2) + circ(17, 18, 2) },
  star: { d: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z' },
  arrow: { d: 'M5 12h14M13 6l6 6-6 6' },
  back: { d: 'M19 12H5M11 6l-6 6 6 6' },
  link: { d: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5' },
  copy: { d: rect(8, 8, 12, 12) + 'M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3' },
  check: { d: 'M4 12.5l5 5L20 6.5' },
  building: { d: rect(5, 3, 14, 18, 1.5) + 'M9 7.5h2M13 7.5h2M9 11.5h2M13 11.5h2M10.5 21v-4h3v4' },
  plus: { d: 'M12 5v14M5 12h14' },
  menu: { d: 'M4 7h16M4 12h16M4 17h16' },
  close: { d: 'M6 6l12 12M18 6L6 18' },
} satisfies Record<string, { d: string; fill?: string }>;

export type IconName = keyof typeof ICONS;

@Component({
  selector: 'ui-icon',
  template: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      @if (icon().d) {
        <path [attr.d]="icon().d" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
      }
      @if (fill()) {
        <path [attr.d]="fill()" fill="currentColor" />
      }
    </svg>
  `,
  styles: `
    :host { display: inline-block; flex: none; width: 20px; height: 20px; line-height: 0; }
    :host(.s) { width: 16px; height: 16px; }
    svg { width: 100%; height: 100%; overflow: visible; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly icon = computed(() => ICONS[this.name()]);
  readonly fill = computed(() => ('fill' in this.icon() ? (this.icon() as unknown as { fill: string }).fill : ''));
}
