import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { ButtonComponent } from '../../../shared/components/ui/button/button.component';
import { BadgeComponent } from '../../../shared/components/ui/badge/badge.component';
import { DeliveryApiService, DeliverySummary } from '../../../core/services/api/delivery-api.service';
import { OrderApiService } from '../../../core/services/api/order-api.service';
import { MiniMapComponent } from '../../map/components/mini-map/mini-map.component';

interface MyPurchase {
  purchase_id: number;
  status: string;
  purchase_date: string;
  total_price: number;
}

@Component({
  selector: 'app-my-orders',
  imports: [TranslocoModule, DatePipe, DecimalPipe, ButtonComponent, BadgeComponent, MiniMapComponent],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <section class="p-6">
        <h2 class="text-2xl font-bold text-foreground">{{ t('orders.title') }}</h2>
        @if (orders().length) {
          <div class="mt-4 space-y-3">
            @for (order of orders(); track order.purchase_id) {
              <div class="rounded-xl border border-border bg-card p-4">
                <div class="flex items-center justify-between gap-3">
                  <span class="font-semibold text-muted-foreground">#{{ order.purchase_id }}</span>
                  <app-badge>{{ order.status }}</app-badge>
                </div>
                <p class="mt-2 text-sm text-muted-foreground">{{ order.purchase_date | date:'medium' }}</p>
                <p class="text-lg font-semibold text-primary">\${{ order.total_price | number:'1.2-2' }}</p>
                <div class="mt-3">
                  <app-button variant="outline" size="sm" (onClick)="toggleSummary(order.purchase_id)">
                    {{ t('orders.track') }}
                  </app-button>
                </div>
                @if (expandedId() === order.purchase_id && summaries()[order.purchase_id]; as summary) {
                  <div class="mt-3 rounded-lg border border-border p-3">
                    <p class="text-sm text-muted-foreground">
                      {{ t('orders.stores') }}: {{ summary.storesCompletamenteAprobadas }}/{{ summary.totalStores }} ·
                      {{ t('orders.items') }}: {{ summary.itemsApproved }}/{{ summary.totalItems }} ·
                      {{ summary.totalDistanceKm != null ? summary.totalDistanceKm.toFixed(1) + ' km' : '' }}
                    </p>
                    @if (summary.routeGeometry?.length) {
                      <div class="mt-3">
                        <app-mini-map [geometry]="summary.routeGeometry || []" />
                      </div>
                    }
                  </div>
                }
              </div>
            }
          </div>
        } @else {
          <p class="mt-2 text-muted-foreground">{{ t('orders.empty') }}</p>
        }
      </section>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyOrdersComponent implements OnInit {
  protected readonly orders = signal<MyPurchase[]>([]);
  protected readonly summaries = signal<Record<number, DeliverySummary>>({});
  protected readonly expandedId = signal<number | null>(null);
  private readonly orderApi = inject(OrderApiService);
  private readonly deliveryApi = inject(DeliveryApiService);

  ngOnInit(): void {
    this.orderApi.getMyOrders().subscribe(orders => this.orders.set((orders || []) as unknown as MyPurchase[]));
  }

  protected toggleSummary(purchaseId: number): void {
    this.expandedId.set(this.expandedId() === purchaseId ? null : purchaseId);
    if (this.expandedId() === purchaseId && !this.summaries()[purchaseId]) {
      this.deliveryApi.getSummaryDelivery(purchaseId).subscribe(summary => {
        this.summaries.update(current => ({ ...current, [purchaseId]: summary }));
      });
    }
  }
}
