import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { ProjectCardComponent } from '../../components/project-card/project-card.component';
import { CtaPanelComponent } from '../../components/cta-panel/cta-panel.component';
import { RevealDirective } from '../../directives/reveal.directive';
import { PROJECTS, ProjectContext } from '../../data/projects';

type Filter = 'all' | 'client' | 'group' | 'personal';

const CONTEXT: Record<Exclude<Filter, 'all'>, ProjectContext> = {
  client: 'Client work',
  group: 'Group project',
  personal: 'Personal project',
};

const count = (filter: Exclude<Filter, 'all'>) =>
  PROJECTS.filter((p) => p.context === CONTEXT[filter]).length;

@Component({
  selector: 'app-work',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ProjectCardComponent, CtaPanelComponent, RevealDirective],
  templateUrl: './work.component.html',
  styleUrl: './work.component.scss',
})
export class WorkComponent {
  protected readonly filters: { key: Filter; label: string }[] = [
    { key: 'all', label: 'Everything' },
    { key: 'client', label: 'Client work' },
    { key: 'group', label: 'Group projects' },
    { key: 'personal', label: 'Personal projects' },
  ];

  protected readonly active = signal<Filter>('all');

  protected readonly projects = computed(() => {
    const filter = this.active();
    if (filter === 'all') return PROJECTS;
    return PROJECTS.filter((p) => p.context === CONTEXT[filter]);
  });

  protected readonly counts: Record<Filter, number> = {
    all: PROJECTS.length,
    client: count('client'),
    group: count('group'),
    personal: count('personal'),
  };

  protected select(filter: Filter): void {
    this.active.set(filter);
  }
}
