import {
  Component,
  ChangeDetectionStrategy,
  input,
  signal,
  computed,
  effect,
  inject,
  PLATFORM_ID,
  HostListener,
  OnDestroy,
  viewChild,
  ElementRef,
} from '@angular/core';
import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import { Shot } from '../../data/projects';

/**
 * Project image gallery: one large view, a thumbnail strip, and a lightbox.
 * Any image that hasn't been added to public/work/ yet falls back to an
 * abstract placeholder, so the layout is identical before and after the real
 * screenshots land.
 */
@Component({
  selector: 'app-gallery',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  templateUrl: './gallery.component.html',
  styleUrl: './gallery.component.scss',
})
export class GalleryComponent implements OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);

  readonly shots = input.required<Shot[]>();
  readonly name = input<string>('');
  /** thumbnails and lightbox are suppressed in the compact (home page) view */
  readonly compact = input<boolean>(false);

  protected readonly active = signal(0);
  protected readonly lightbox = signal(false);
  private readonly failed = signal<ReadonlySet<number>>(new Set<number>());
  /** indices whose image has finished loading — drives the skeleton + fade-in */
  private readonly loaded = signal<ReadonlySet<number>>(new Set<number>());

  // refs for lightbox focus management
  private readonly triggerRef = viewChild<ElementRef<HTMLElement>>('trigger');
  private readonly closeRef = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');
  private readonly dialogRef = viewChild<ElementRef<HTMLElement>>('dialog');

  protected readonly current = computed(() => this.shots()[this.active()]);
  protected readonly total = computed(() => this.shots().length);
  protected readonly hasMany = computed(() => !this.compact() && this.total() > 1);
  /** more than one shot → show arrows, dots and allow swipe (both views) */
  protected readonly canSwap = computed(() => this.total() > 1);

  // --- finger-following swipe carousel (the inline main view) ---
  /** live horizontal drag in px; the track follows the finger while this is set */
  protected readonly dragOffset = signal(0);
  /** true while a horizontal drag is in flight — kills the settle transition */
  protected readonly dragging = signal(false);
  /** -active * 100% of the viewport, plus whatever the finger has dragged */
  protected readonly trackTransform = computed(
    () => `translateX(calc(${-this.active() * 100}% + ${this.dragOffset()}px))`
  );
  private startX = 0;
  private startY = 0;
  private width = 1;
  private pointerId = -1;
  private axis: 'none' | 'x' | 'y' = 'none';
  private movedX = false;

  constructor() {
    // warm the browser cache for the neighbouring shots so a swipe lands instantly
    effect(() => {
      const active = this.active();
      const shots = this.shots();
      if (!isPlatformBrowser(this.platformId)) return;
      for (const i of [active - 1, active + 1]) {
        const shot = shots[i];
        if (shot) {
          const img = new Image();
          img.src = shot.src;
        }
      }
    });
  }

  protected isMissing(index: number): boolean {
    return this.failed().has(index);
  }

  protected onError(index: number): void {
    const next = new Set(this.failed());
    next.add(index);
    this.failed.set(next);
  }

  protected isLoaded(index: number): boolean {
    return this.loaded().has(index);
  }

  protected onLoad(index: number): void {
    if (this.loaded().has(index)) return;
    const next = new Set(this.loaded());
    next.add(index);
    this.loaded.set(next);
  }

  protected select(index: number): void {
    this.active.set(index);
  }

  /** lightbox prev/next — wraps around */
  protected step(delta: number): void {
    const count = this.total();
    if (count < 2) return;
    this.active.set((this.active() + delta + count) % count);
  }

  /** inline arrows — clamped, so the carousel never slides past its ends */
  protected nudge(delta: number): void {
    const next = this.active() + delta;
    if (next < 0 || next > this.total() - 1) return;
    this.active.set(next);
  }

  protected onPointerDown(event: PointerEvent): void {
    if (this.total() < 2) return;
    this.startX = event.clientX;
    this.startY = event.clientY;
    this.width = (event.currentTarget as HTMLElement).clientWidth || 1;
    this.pointerId = event.pointerId;
    this.axis = 'none';
    this.movedX = false;
  }

  protected onPointerMove(event: PointerEvent): void {
    if (this.pointerId !== event.pointerId) return;
    const dx = event.clientX - this.startX;
    const dy = event.clientY - this.startY;
    // first real movement decides whether this is a swipe or a vertical scroll
    if (this.axis === 'none') {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      this.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (this.axis === 'x') {
        this.dragging.set(true);
        (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
      }
    }
    if (this.axis !== 'x') return;
    this.movedX = true;
    // rubber-band when dragging past the first or last shot
    const atStart = this.active() === 0 && dx > 0;
    const atEnd = this.active() === this.total() - 1 && dx < 0;
    this.dragOffset.set(atStart || atEnd ? dx * 0.35 : dx);
  }

  protected onPointerUp(event: PointerEvent): void {
    if (this.pointerId !== event.pointerId) return;
    this.pointerId = -1;
    if (this.axis === 'x') {
      const dx = event.clientX - this.startX;
      // settle to the next/prev shot once the drag clears ~20% of the width
      const threshold = Math.max(40, this.width * 0.2);
      if (dx <= -threshold) this.nudge(1);
      else if (dx >= threshold) this.nudge(-1);
      this.dragOffset.set(0);
      this.dragging.set(false);
    }
    this.axis = 'none';
  }

  protected onPointerCancel(): void {
    this.pointerId = -1;
    this.axis = 'none';
    this.dragOffset.set(0);
    this.dragging.set(false);
  }

  /** a clean tap opens the lightbox; a drag does not */
  protected onTrackClick(): void {
    if (this.movedX) {
      this.movedX = false;
      return;
    }
    this.open();
  }

  protected open(): void {
    if (this.compact()) return;
    this.lightbox.set(true);
    this.lockScroll(true);
    // move focus into the dialog once it has rendered
    this.focusLater(() => this.closeRef()?.nativeElement.focus());
  }

  protected close(): void {
    this.lightbox.set(false);
    this.lockScroll(false);
    // return focus to the thumbnail/view that opened it
    this.focusLater(() => this.triggerRef()?.nativeElement.focus());
  }

  @HostListener('document:keydown', ['$event'])
  protected onKey(event: KeyboardEvent): void {
    if (!this.lightbox()) return;
    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        this.close();
        break;
      case 'ArrowRight':
        event.preventDefault();
        this.step(1);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        this.step(-1);
        break;
      case 'Tab':
        this.trapTab(event);
        break;
    }
  }

  /** keep Tab focus cycling inside the open lightbox */
  private trapTab(event: KeyboardEvent): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const dialog = this.dialogRef()?.nativeElement;
    if (!dialog) return;
    const items = Array.from(dialog.querySelectorAll<HTMLElement>('button')).filter(
      (el) => !el.hasAttribute('disabled')
    );
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const activeEl = document.activeElement as HTMLElement | null;
    if (!activeEl || !dialog.contains(activeEl)) {
      event.preventDefault();
      first.focus();
    } else if (event.shiftKey && activeEl === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && activeEl === last) {
      event.preventDefault();
      first.focus();
    }
  }

  private focusLater(fn: () => void): void {
    if (!isPlatformBrowser(this.platformId)) return;
    setTimeout(fn, 0);
  }

  ngOnDestroy(): void {
    this.lockScroll(false);
  }

  private lockScroll(locked: boolean): void {
    if (!isPlatformBrowser(this.platformId)) return;
    document.body.style.overflow = locked ? 'hidden' : '';
  }
}
