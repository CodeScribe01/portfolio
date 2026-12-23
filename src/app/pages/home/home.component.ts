import {
  Component,
  ChangeDetectionStrategy,
  signal,
  AfterViewInit,
  inject,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProjectCardComponent } from '../../components/project-card/project-card.component';
import { CtaPanelComponent } from '../../components/cta-panel/cta-panel.component';
import { TechRowComponent } from '../../components/tech-row/tech-row.component';
import { RevealDirective } from '../../directives/reveal.directive';
import { CopyDirective } from '../../directives/copy.directive';
import { TiltDirective } from '../../directives/tilt.directive';
import { MagneticDirective } from '../../directives/magnetic.directive';
import { PROFILE, SUMMARY, FACTS } from '../../data/profile';
import { FEATURED } from '../../data/projects';
import { ROLES, EDUCATION } from '../../data/experience';
import { TECH_ROW } from '../../data/tech-stack';

@Component({
  selector: 'app-home',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    ProjectCardComponent,
    CtaPanelComponent,
    TechRowComponent,
    RevealDirective,
    CopyDirective,
    TiltDirective,
    MagneticDirective,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements AfterViewInit {
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly profile = PROFILE;
  protected readonly summary = SUMMARY;
  protected readonly facts = FACTS;
  protected readonly featured = FEATURED;
  protected readonly currentRole = ROLES[0];
  protected readonly education = EDUCATION[0];

  /** chips in the stack tile — the marks the day actually runs on */
  protected readonly dailyStack = TECH_ROW.slice(0, 5).map((item) => item.name);

  /** the picture tile shows the first featured project */
  protected readonly hero = FEATURED[0];
  protected readonly heroStack = FEATURED[0].stack.slice(0, 3).join(' · ');
  protected readonly shotOk = signal(true);

  /** headline words rise in sequence once the component paints */
  protected readonly headline = ['Systems', 'that', 'move', 'real', 'work', 'through.'];
  protected readonly accentFrom = 3;
  protected readonly lit = signal(false);

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.lit.set(true);
      return;
    }
    requestAnimationFrame(() => setTimeout(() => this.lit.set(true), 90));
  }
}
