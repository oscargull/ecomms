import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn } from '../../../utils/cn';

export type AlertVariant = 'default' | 'destructive';

@Component({
  selector: 'app-alert',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div role="alert" [class]="classes()"><ng-content /></div>`,
})
export class AlertComponent {
  readonly variant = input<AlertVariant>('default');
  readonly class = input('');
  readonly classes = computed(() =>
    cn(
      'relative w-full rounded-lg border px-4 py-3 text-sm grid has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] grid-cols-[0_1fr] has-[>svg]:gap-x-3 gap-y-0.5 items-start [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current',
      this.variant() === 'destructive'
        ? 'text-destructive bg-card [&>svg]:text-current *:data-[slot=alert-description]:text-destructive/90'
        : 'bg-card text-card-foreground *:data-[slot=alert-description]:text-muted-foreground',
      this.class(),
    ),
  );
}

@Component({
  selector: 'app-alert-title',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [class]="classes()"><ng-content /></div>`,
})
export class AlertTitleComponent {
  readonly class = input('');
  readonly classes = computed(() => cn('col-start-2 line-clamp-1 min-h-4 font-medium tracking-tight', this.class()));
}

@Component({
  selector: 'app-alert-description',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [class]="classes()"><ng-content /></div>`,
})
export class AlertDescriptionComponent {
  readonly class = input('');
  readonly classes = computed(() => cn('text-sm col-start-2 grid justify-items-start gap-1', this.class()));
}
