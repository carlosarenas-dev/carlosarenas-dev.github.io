import { DestroyRef, Directive, ElementRef, inject, input } from '@angular/core';
import gsap from 'gsap';
import { REDUCED, TOUCH } from '../site';

/**
 * El elemento se deja atraer por el cursor cuando está cerca y vuelve con rebote al alejarse.
 * Si tiene un hijo con [data-magnetic-inner], este se mueve un poco más (efecto de profundidad).
 */
@Directive({ selector: '[magnetic]' })
export class MagneticDirective {
  readonly magnetic = input<number | string>(0.35);

  constructor() {
    if (TOUCH || REDUCED) return;
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    let inside = false;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const reach = Math.max(r.width, r.height) * 0.85 + 30;
      const k = Number(this.magnetic() || 0.35);
      const inner = el.querySelector<HTMLElement>('[data-magnetic-inner]');
      if (Math.hypot(dx, dy) < reach) {
        inside = true;
        gsap.to(el, { x: dx * k, y: dy * k, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
        if (inner) gsap.to(inner, { x: dx * k * 0.45, y: dy * k * 0.45, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
      } else if (inside) {
        inside = false;
        gsap.to(el, { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, 0.35)', overwrite: 'auto' });
        if (inner) gsap.to(inner, { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, 0.35)', overwrite: 'auto' });
      }
    };
    addEventListener('pointermove', onMove, { passive: true });
    inject(DestroyRef).onDestroy(() => removeEventListener('pointermove', onMove));
  }
}
