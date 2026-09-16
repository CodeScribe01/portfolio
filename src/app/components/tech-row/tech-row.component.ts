import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TECH_ROW } from '../../data/tech-stack';

/**
 * The moving stripe: what I build with, sliding across a navy band.
 * Two identical passes so the loop is seamless; it pauses on hover and
 * stands still under reduced motion.
 */
@Component({
  selector: 'app-tech-row',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tech-row.component.html',
  styleUrl: './tech-row.component.scss',
})
export class TechRowComponent {
  protected readonly tech = TECH_ROW;
  protected readonly passes = [0, 1];
}
