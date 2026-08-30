import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn } from '../../../utils/cn';

@Component({
  selector: 'app-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [class]="classes()"><ng-content /></div>`,
})
export class CardComponent {
  readonly class = input('');
  readonly classes = computed(() =>
    cn('bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm', this.class()),
  );
}

@Component({
  selector: 'app-card-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [class]="classes()"><ng-content /></div>`,
})
export class CardHeaderComponent {
  readonly class = input('');
  readonly classes = computed(() =>
    cn('@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6', this.class()),
  );
}

@Component({
  selector: 'app-card-title',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [class]="classes()"><ng-content /></div>`,
})
export class CardTitleComponent {
  readonly class = input('');
  readonly classes = computed(() => cn('leading-none font-semibold', this.class()));
}

@Component({
  selector: 'app-card-description',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [class]="classes()"><ng-content /></div>`,
})
export class CardDescriptionComponent {
  readonly class = input('');
  readonly classes = computed(() => cn('text-muted-foreground text-sm', this.class()));
}

@Component({
  selector: 'app-card-content',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [class]="classes()"><ng-content /></div>`,
})
export class CardContentComponent {
  readonly class = input('');
  readonly classes = computed(() => cn('px-6', this.class()));
}

@Component({
  selector: 'app-card-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [class]="classes()"><ng-content /></div>`,
})
export class CardFooterComponent {
  readonly class = input('');
  readonly classes = computed(() => cn('flex items-center px-6 [.border-t]:pt-6', this.class()));
}
