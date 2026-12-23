import { Directive, input, signal, OnDestroy } from '@angular/core';
import { copyText } from '../utils/clipboard';

/**
 * Copy-to-clipboard affordance. Put `[appCopy]="theText"` on a button and call
 * `copy()` on click; the exported `copied()` signal flips true for ~2s so the
 * template can show a "Copied ✓" confirmation.
 *
 *   <button [appCopy]="email" #c="appCopy" (click)="c.copy()">
 *     {{ c.copied() ? 'Copied ✓' : 'Copy' }}
 *   </button>
 */
@Directive({
  selector: '[appCopy]',
  standalone: true,
  exportAs: 'appCopy',
})
export class CopyDirective implements OnDestroy {
  /** the text to place on the clipboard */
  readonly text = input.required<string>({ alias: 'appCopy' });

  readonly copied = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;

  async copy(): Promise<void> {
    const ok = await copyText(this.text());
    if (!ok) return;
    this.copied.set(true);
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(false), 2000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearTimeout(this.timer);
  }
}
