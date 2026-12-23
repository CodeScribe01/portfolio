import {
  Component,
  ChangeDetectionStrategy,
  input,
  signal,
  computed,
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

  // horizontal swipe / drag across the image
  private swipeX = 0;
  private swipeY = 0;
  private swipeActive = false;
  private suppressClick = false;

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

  protected step(delta: number): void {
    const count = this.total();
    if (count < 2) return;
    this.active.set((this.active() + delta + count) % count);
  }

  protected onPointerDown(event: PointerEvent): void {
    this.swipeX = event.clientX;
    this.swipeY = event.clientY;
    this.swipeActive = true;
  }

  protected onPointerUp(event: PointerEvent): void {
    if (!this.swipeActive) return;
    this.swipeActive = false;
    const dx = event.clientX - this.swipeX;
    const dy = event.clientY - this.swipeY;
    // a mostly-horizontal drag past the threshold swaps the image
    if (this.total() > 1 && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      this.step(dx < 0 ? 1 : -1);
      this.suppressClick = true; // this was a swipe, not a tap — don't open the lightbox
    }
  }

  protected open(): void {
    if (this.suppressClick) {
      this.suppressClick = false;
      return;
    }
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
