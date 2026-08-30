import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn } from '../../../utils/cn';

@Component({
  selector: 'app-avatar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span [class]="classes()"><ng-content /></span>`,
})
export class AvatarComponent {
  readonly class = input('');
  readonly classes = computed(() =>
    cn('relative flex size-8 shrink-0 overflow-hidden rounded-full', this.class()),
  );
}

@Component({
  selector: 'app-avatar-image',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<img [src]="src()" [alt]="alt()" [class]="classes()" />`,
})
export class AvatarImageComponent {
  readonly src = input.required<string>();
  readonly alt = input('');
  readonly class = input('');
  readonly classes = computed(() => cn('aspect-square size-full object-cover', this.class()));
}

@Component({
  selector: 'app-avatar-fallback',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span [class]="classes()"><ng-content /></span>`,
})
export class AvatarFallbackComponent {
  readonly class = input('');
  readonly classes = computed(() =>
    cn('bg-muted flex size-full items-center justify-center rounded-full text-xs font-medium', this.class()),
  );
}
