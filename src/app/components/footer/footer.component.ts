import {
  Component,
  ChangeDetectionStrategy,
  afterNextRender,
  isDevMode,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { PROFILE, VISIT_COUNTER } from '../../data/profile';

/** set once this tab has been counted, so a reload reads the total instead of adding to it */
const COUNTED_FLAG = 'visit-counted';

@Component({
  selector: 'app-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
})
export class FooterComponent {
  protected readonly profile = PROFILE;
  protected readonly year = new Date().getFullYear();

  /** formatted visit total; stays null (and hidden) until the counter answers */
  protected readonly visits = signal<string | null>(null);

  constructor() {
    // browser only, and never from `ng serve` or the tests, so local work can't inflate the count
    afterNextRender(() => {
      if (!isDevMode()) void this.loadVisits();
    });
  }

  /** one visit per browser session: the first page view hits the counter, later ones only read it */
  private async loadVisits(): Promise<void> {
    const counted = readFlag();
    const { endpoint, namespace, key } = VISIT_COUNTER;

    try {
      const res = await fetch(`${endpoint}/${counted ? 'get' : 'hit'}/${namespace}/${key}`);
      if (!res.ok) return;

      const { value } = (await res.json()) as { value?: unknown };
      if (typeof value !== 'number') return;

      this.visits.set(value.toLocaleString('en'));
      if (!counted) writeFlag();
    } catch {
      // counter unreachable: the footer just shows no count
    }
  }
}

function readFlag(): boolean {
  try {
    return sessionStorage.getItem(COUNTED_FLAG) === '1';
  } catch {
    return false;
  }
}

function writeFlag(): void {
  try {
    sessionStorage.setItem(COUNTED_FLAG, '1');
  } catch {
    // storage blocked: the next reload counts again, which is harmless
  }
}
