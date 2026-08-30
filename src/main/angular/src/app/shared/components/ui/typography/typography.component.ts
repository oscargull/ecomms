import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn } from '../../../utils/cn';

export type TypographyVariant =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'body-large'
  | 'body'
  | 'small'
  | 'muted'
  | 'lead';

@Component({
  selector: 'app-typography',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span [class]="classes()"><ng-content /></span>`,
})
export class TypographyComponent {
  readonly variant = input<TypographyVariant>('body');
  readonly class = input('');
  readonly classes = computed(() => {
    const styles: Record<TypographyVariant, string> = {
      h1: 'text-4xl font-bold tracking-tight sm:text-5xl',
      h2: 'text-3xl font-semibold tracking-tight',
      h3: 'text-2xl font-semibold tracking-tight',
      h4: 'text-xl font-semibold tracking-tight',
      'body-large': 'text-lg',
      body: 'text-base',
      small: 'text-sm',
      muted: 'text-sm text-muted-foreground',
      lead: 'text-xl text-muted-foreground',
    };

    return cn(styles[this.variant()], this.class());
  });
}
