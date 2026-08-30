import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn } from '../../../utils/cn';

export type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline';

@Component({
  selector: 'app-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span [class]="classes()"><ng-content /></span>`,
})
export class BadgeComponent {
  readonly variant = input<BadgeVariant>('default');
  readonly class = input('');
  readonly classes = computed(() =>
    cn(
      'inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 [&>svg]:pointer-events-none transition-colors',
      this.variantClass(),
      this.class(),
    ),
  );

  private readonly variantClass = computed(() => {
    switch (this.variant()) {
      case 'secondary':
        return 'border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90';
      case 'destructive':
        return 'border-transparent bg-destructive text-destructive-foreground [a&]:hover:bg-destructive/90';
      case 'outline':
        return 'text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground';
      default:
        return 'border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90';
    }
  });
}
