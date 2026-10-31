import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { DatePipe, SlicePipe, DecimalPipe } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { Order } from '../../../../core/services/api/order-api.service';
import { BadgeComponent } from '../../ui/badge/badge.component';

@Component({
  selector: 'app-order-card',
  standalone: true,
  imports: [DatePipe, SlicePipe, DecimalPipe, TranslocoModule, BadgeComponent],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <div class="rounded-xl border border-border bg-card p-4 shadow-sm">
        <div class="mb-3 flex items-center justify-between">
          <span class="font-semibold text-muted-foreground">#{{ order.order_id.toString() | slice:0:8 }}</span>
          <app-badge [variant]="statusVariant()">
            {{ t('orders.status.' + statusKey()) }}
          </app-badge>
        </div>
        <p class="mb-2 text-sm text-muted-foreground">{{ order.order_date | date:'medium' }}</p>
        <p class="text-lg font-semibold text-primary">
          Total: \${{ order.total_price | number:'1.2-2' }}
        </p>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderCardComponent {
  @Input() order!: Order;

  protected statusKey(): string {
    const map: Record<string, string> = {
      'PENDIENTE': 'pending',
      'EN_PROCESO': 'inProgress',
      'ENTREGADO': 'delivered',
      'CANCELADO': 'cancelled',
    };
    return map[this.order.status?.toUpperCase()] || 'pending';
  }

  protected statusVariant(): 'default' | 'secondary' | 'destructive' | 'outline' {
    const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      pending: 'secondary',
      inProgress: 'default',
      delivered: 'outline',
      cancelled: 'destructive',
    };
    return map[this.statusKey()] || 'default';
  }
}
