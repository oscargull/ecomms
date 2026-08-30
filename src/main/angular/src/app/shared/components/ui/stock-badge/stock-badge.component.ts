import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { BadgeComponent, BadgeVariant } from '../badge/badge.component';

@Component({
  selector: 'app-stock-badge',
  standalone: true,
  imports: [BadgeComponent, TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-badge [variant]="variant()">{{ labelKey() | transloco }}</app-badge>`,
})
export class StockBadgeComponent {
  readonly stock = input(0);
  readonly threshold = input(10);
  readonly variant = computed<BadgeVariant>(() => {
    if (this.stock() <= 0) return 'destructive';
    return this.stock() <= this.threshold() ? 'secondary' : 'default';
  });
  readonly labelKey = computed(() => {
    if (this.stock() <= 0) return 'common.stock.out';
    return this.stock() <= this.threshold() ? 'common.stock.low' : 'common.stock.in';
  });
}
