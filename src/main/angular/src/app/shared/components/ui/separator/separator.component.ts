import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn } from '../../../utils/cn';

@Component({
  selector: 'app-separator',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div role="none" [attr.aria-orientation]="orientation()" [class]="classes()"></div>`,
})
export class SeparatorComponent {
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');
  readonly class = input('');
  readonly classes = computed(() =>
    cn(
      'bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px',
      this.orientation() === 'vertical' ? 'self-stretch' : '',
      this.class(),
    ),
  );
}
