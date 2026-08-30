import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn } from '../../../utils/cn';

@Component({
  selector: 'app-label',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<label [attr.for]="for()" [class]="classes()"><ng-content /></label>`,
})
export class LabelComponent {
  readonly for = input('');
  readonly class = input('');
  readonly classes = computed(() =>
    cn(
      'flex select-none items-center gap-2 rounded-md text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
      this.class(),
    ),
  );
}
