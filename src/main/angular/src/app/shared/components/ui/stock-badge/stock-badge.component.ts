import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { HlmBadgeImports, type BadgeVariants } from '@spartan-ng/helm/badge';

@Component({
  selector: 'app-stock-badge',
  standalone: true,
  imports: [HlmBadgeImports, TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span hlmBadge [variant]="variant()">{{ labelKey() | transloco }}</span>`,
})
export class StockBadgeComponent {
  readonly stock = input(0);
  readonly threshold = input(10);
  readonly variant = computed<BadgeVariants['variant']>(() => {
    if (this.stock() <= 0) return 'destructive';
    return this.stock() <= this.threshold() ? 'secondary' : 'default';
  });
  readonly labelKey = computed(() => {
    if (this.stock() <= 0) return 'common.stock.out';
    return this.stock() <= this.threshold() ? 'common.stock.low' : 'common.stock.in';
  });
}
