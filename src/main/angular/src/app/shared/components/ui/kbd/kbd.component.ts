import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn } from '../../../utils/cn';

@Component({
  selector: 'app-kbd',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<kbd [class]="classes()"><ng-content /></kbd>`,
})
export class KbdComponent {
  readonly class = input('');
  readonly classes = computed(() =>
    cn(
      'bg-muted text-muted-foreground border rounded px-1.5 py-0.5 font-mono text-xs font-medium inline-flex items-center h-5',
      this.class(),
    ),
  );
}
