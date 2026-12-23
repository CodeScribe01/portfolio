import {
  Component,
  ChangeDetectionStrategy,
  signal,
  computed,
  inject,
  effect,
  HostListener,
  PLATFORM_ID,
  viewChild,
  ElementRef,
} from '@angular/core';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { PROFILE } from '../../data/profile';
import { copyText } from '../../utils/clipboard';
import { CommandService } from '../../services/command.service';

interface Cmd {
  label: string;
  hint: string;
  keywords: string;
  icon: string;
  run: () => void;
}

/**
 * ⌘/Ctrl-K command palette: a keyboard-first launcher to jump to pages, copy
 * the email, download the CV, or open external profiles. Solid light panel —
 * no blur. Rendered once (where the component is placed) and toggled globally.
 */
@Component({
  selector: 'app-command-palette',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './command-palette.component.html',
  styleUrl: './command-palette.component.scss',
})
export class CommandPaletteComponent {
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  protected readonly cmd = inject(CommandService);

  private readonly searchRef = viewChild<ElementRef<HTMLInputElement>>('search');

  protected readonly query = signal('');
  protected readonly selected = signal(0);

  private readonly commands: Cmd[] = [
    { label: 'Home', hint: 'Page', keywords: 'home start landing', icon: '→', run: () => this.go('/') },
    { label: 'Work', hint: 'Page', keywords: 'work projects portfolio', icon: '→', run: () => this.go('/work') },
    { label: 'About', hint: 'Page', keywords: 'about background experience', icon: '→', run: () => this.go('/about') },
    { label: 'Contact', hint: 'Page', keywords: 'contact message form', icon: '→', run: () => this.go('/contact') },
    {
      label: 'Copy email address',
      hint: PROFILE.email,
      keywords: 'copy email mail clipboard address',
      icon: '⧉',
      run: () => void copyText(PROFILE.email),
    },
    {
      label: 'Download résumé',
      hint: 'PDF',
      keywords: 'resume cv download pdf curriculum',
      icon: '↓',
      run: () => this.openExternal(PROFILE.cv),
    },
    {
      label: 'GitHub',
      hint: PROFILE.githubHandle,
      keywords: 'github code source repositories',
      icon: '↗',
      run: () => this.openExternal(PROFILE.github),
    },
    {
      label: 'LinkedIn',
      hint: PROFILE.linkedinHandle,
      keywords: 'linkedin profile network recruiters',
      icon: '↗',
      run: () => this.openExternal(PROFILE.linkedin),
    },
  ];

  protected readonly results = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.commands;
    return this.commands.filter((c) => (c.label + ' ' + c.keywords).toLowerCase().includes(q));
  });

  constructor() {
    // reset + focus the field whenever the palette opens
    effect(() => {
      if (!this.cmd.isOpen()) return;
      this.query.set('');
      this.selected.set(0);
      if (isPlatformBrowser(this.platformId)) {
        setTimeout(() => this.searchRef()?.nativeElement.focus(), 0);
      }
    });
  }

  @HostListener('document:keydown', ['$event'])
  protected onKey(event: KeyboardEvent): void {
    if ((event.metaKey || event.ctrlKey) && (event.key === 'k' || event.key === 'K')) {
      event.preventDefault();
      this.cmd.toggle();
      return;
    }
    if (!this.cmd.isOpen()) return;

    const items = this.results();
    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        this.cmd.close();
        break;
      case 'ArrowDown':
        event.preventDefault();
        this.selected.set(items.length ? (this.selected() + 1) % items.length : 0);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.selected.set(items.length ? (this.selected() - 1 + items.length) % items.length : 0);
        break;
      case 'Enter': {
        event.preventDefault();
        const item = items[this.selected()];
        if (item) this.execute(item);
        break;
      }
    }
  }

  protected onQuery(value: string): void {
    this.query.set(value);
    this.selected.set(0);
  }

  protected execute(item: Cmd): void {
    this.cmd.close();
    item.run();
  }

  private go(path: string): void {
    this.router.navigateByUrl(path);
  }

  private openExternal(url: string): void {
    if (!isPlatformBrowser(this.platformId)) return;
    window.open(url, '_blank', 'noopener');
  }
}
