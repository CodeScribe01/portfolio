import { Injectable, signal } from '@angular/core';

/** Open/close state for the ⌘K command palette, shared across triggers. */
@Injectable({ providedIn: 'root' })
export class CommandService {
  readonly isOpen = signal(false);

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  toggle(): void {
    this.isOpen.update((v) => !v);
  }
}
