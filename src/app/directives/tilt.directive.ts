import { Directive, ElementRef, inject, PLATFORM_ID, HostListener, input } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Subtle 3D tilt toward the pointer, for bento tiles. Solid transform only —
 * no shadows or gradients. Disabled on touch screens and under reduced motion.
 */
@Directive({
  selector: '[appTilt]',
  standalone: true,
})
export class TiltDirective {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly platformId = inject(PLATFORM_ID);

  /** maximum rotation, in degrees */
  readonly max = input<number>(6);
  /** lift toward the viewer, in px */
  readonly lift = input<number>(4);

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
    const px = (event.clientX - r.left) / r.width - 0.5; // -0.5 … 0.5
    const py = (event.clientY - r.top) / r.height - 0.5;
    const m = this.max();
    node.style.transition = 'transform 80ms ease-out';
    node.style.transform =
      `perspective(900px) rotateX(${(-py * m).toFixed(2)}deg) ` +
      `rotateY(${(px * m).toFixed(2)}deg) translateY(${-this.lift()}px)`;
  }

  @HostListener('pointerleave')
  onLeave(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const node = this.el.nativeElement;
    node.style.transition = 'transform 300ms cubic-bezier(0.2, 0.8, 0.2, 1)';
    node.style.transform = '';
  }
}
