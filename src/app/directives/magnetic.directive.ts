import { Directive, ElementRef, inject, PLATFORM_ID, HostListener, input } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * "Magnetic" button: nudges toward the pointer as it approaches, snaps back on
 * leave. Transform only. Disabled on touch screens and under reduced motion.
 */
@Directive({
  selector: '[appMagnetic]',
  standalone: true,
})
export class MagneticDirective {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly platformId = inject(PLATFORM_ID);

  /** fraction of the pointer offset to follow */
  readonly strength = input<number>(0.35);
  /** maximum travel, in px */
  readonly max = input<number>(8);

  private get enabled(): boolean {
    if (!isPlatformBrowser(this.platformId)) return false;
    return (
      !window.matchMedia('(pointer: coarse)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  @HostListener('pointermove', ['$event'])
  onMove(event: PointerEvent): void {
    if (!this.enabled || event.pointerType === 'touch') return;
    const node = this.el.nativeElement;
    const r = node.getBoundingClientRect();
    const dx = event.clientX - (r.left + r.width / 2);
    const dy = event.clientY - (r.top + r.height / 2);
    const s = this.strength();
    const cap = this.max();
    const tx = Math.max(-cap, Math.min(cap, dx * s));
    const ty = Math.max(-cap, Math.min(cap, dy * s));
    node.style.transition = 'transform 80ms ease-out';
    node.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px)`;
  }

  @HostListener('pointerleave')
  onLeave(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const node = this.el.nativeElement;
    node.style.transition = 'transform 300ms cubic-bezier(0.2, 0.8, 0.2, 1)';
    node.style.transform = '';
  }
}
