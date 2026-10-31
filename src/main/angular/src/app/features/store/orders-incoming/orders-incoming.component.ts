import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { ButtonComponent } from '../../../shared/components/ui/button/button.component';
import {
  DeliveryApiService,
  PurchaseItem,
} from '../../../core/services/api/delivery-api.service';
import { OrderApiService, Order } from '../../../core/services/api/order-api.service';
import { AuthService } from '../../../core/services/state/auth.service';
import { RankedRoutesModalComponent } from './ranked-routes-modal.component';
import { interval, switchMap, takeWhile, timer } from 'rxjs';

@Component({
  selector: 'app-orders-incoming',
  imports: [TranslocoModule, ButtonComponent, RankedRoutesModalComponent],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <section class="space-y-8 p-6">
        <div>
          <h2 class="text-2xl font-bold text-foreground">{{ t('delivery.flow.purchases') }}</h2>
          @if (groups().length) {
            <div class="mt-4 space-y-3">
              @for (group of groups(); track group.purchaseId) {
                <div class="rounded-xl border border-border bg-card p-4">
                  <div class="flex items-center justify-between">
                    <span class="font-semibold text-foreground">#{{ group.purchaseId }}</span>
                    <app-button variant="outline" size="sm" (onClick)="openRoutes(group.purchaseId)">{{ t('delivery.flow.viewRoutes') }}</app-button>
                  </div>
                  <ul class="mt-3 space-y-2">
                    @for (item of group.items; track item.purchase_item_id) {
                      <li class="flex items-center justify-between gap-3 rounded-lg border border-border p-2">
                        <span class="min-w-0 truncate text-sm text-foreground">{{ item.product_title || '#' + item.product_id }}</span>
                        <app-button variant="outline" size="sm" (onClick)="approve(item)">{{ t('delivery.flow.approve') }}</app-button>
                      </li>
                    }
                  </ul>
                </div>
              }
            </div>
          } @else {
            <p class="mt-2 text-muted-foreground">{{ t('delivery.flow.emptyPurchases') }}</p>
          }
        </div>

        <div>
          <h2 class="text-2xl font-bold text-foreground">{{ t('delivery.flow.b2b') }}</h2>
          @if (orders().length) {
            <div class="mt-4 space-y-3">
              @for (order of orders(); track order.order_id) {
                <div class="rounded-xl border border-border bg-card p-4">
                  <div class="flex items-center justify-between gap-3">
                    <div>
                      <p class="font-semibold text-foreground">#{{ order.order_id }}</p>
                      <p class="text-sm text-muted-foreground">{{ order.order_date }}</p>
                    </div>
                    @if (order.delivery_status === 'PENDING') {
                      <app-button (onClick)="startDelivery(order)">{{ t('delivery.flow.start') }}</app-button>
                    } @else if (order.delivery_status === 'IN_PROGRESS') {
                      <span class="text-sm font-medium text-primary">
                        {{ t('delivery.flow.deliveredIn') }} {{ countdown(order.order_id) }}
                      </span>
                    } @else {
                      <span class="text-sm text-muted-foreground">{{ order.delivery_status }}</span>
                    }
                  </div>
                </div>
              }
            </div>
          } @else {
            <p class="mt-2 text-muted-foreground">{{ t('delivery.flow.emptyB2b') }}</p>
          }
        </div>
      </section>

      <app-ranked-routes-modal [(open)]="routesOpen" [purchaseId]="selectedPurchaseId()" (confirmed)="confirmRoute()" />
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersIncomingComponent implements OnInit {
  protected readonly items = signal<PurchaseItem[]>([]);
  protected readonly orders = signal<Order[]>([]);
  protected readonly countdowns = signal<Record<string, number>>({});
  protected readonly routesOpen = signal(false);
  protected readonly selectedPurchaseId = signal(1);

  private readonly auth = inject(AuthService);
  private readonly deliveryApi = inject(DeliveryApiService);
  private readonly orderApi = inject(OrderApiService);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.loadPurchaseItems();
    this.loadOrders();
  }

  protected groups = signal<{ purchaseId: number; items: PurchaseItem[] }[]>([]);

  protected openRoutes(purchaseId: number): void {
    this.selectedPurchaseId.set(purchaseId);
    this.routesOpen.set(true);
  }

  protected confirmRoute(): void {
    this.deliveryApi.planRoute(this.selectedPurchaseId()).subscribe();
  }

  protected approve(item: PurchaseItem): void {
    this.deliveryApi.approveItem(item.purchase_item_id).subscribe(() => this.loadPurchaseItems());
  }

  protected startDelivery(order: Order): void {
    this.orderApi.startDelivery(order.order_id).subscribe(response => {
      this.updateOrderStatus(order.order_id, 'IN_PROGRESS');
      this.countdowns.update(current => ({ ...current, [String(order.order_id)]: response.estimatedTime ?? 40 }));
      const countdown = interval(1000).subscribe(() => {
        this.countdowns.update(current => {
          const value = current[String(order.order_id)];
          if (value == null || value <= 0) return current;
          return { ...current, [String(order.order_id)]: value - 1 };
        });
      });
      this.destroyRef.onDestroy(() => countdown.unsubscribe());
      const poll = timer(0, 3000)
        .pipe(
          switchMap(() => this.orderApi.getDeliveryStatus(order.order_id)),
          takeWhile(status => status.status !== 'DELIVERED', true),
        )
        .subscribe(status => {
          if (status.status === 'DELIVERED') {
            this.updateOrderStatus(order.order_id, 'DELIVERED');
            this.countdowns.update(current => ({ ...current, [String(order.order_id)]: 0 }));
          }
        });
      this.destroyRef.onDestroy(() => poll.unsubscribe());
    });
  }

  protected countdown(orderId: string | number): string {
    const total = this.countdowns()[String(orderId)] ?? 0;
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
  }

  private loadPurchaseItems(): void {
    const businessId = this.auth.businessId();
    if (!businessId) return;
    this.deliveryApi.getBusinessPurchaseItems(businessId).subscribe(data => {
      this.items.set(data || []);
      this.groups.set(this.groupItems(data || []));
    });
  }

  private groupItems(items: PurchaseItem[]): { purchaseId: number; items: PurchaseItem[] }[] {
    const byPurchase = new Map<number, PurchaseItem[]>();
    items.forEach(item => {
      const list = byPurchase.get(item.purchase_id) || [];
      list.push(item);
      byPurchase.set(item.purchase_id, list);
    });
    return [...byPurchase.entries()].map(([purchaseId, purchaseItems]) => ({ purchaseId, items: purchaseItems }));
  }

  private loadOrders(): void {
    const businessId = this.auth.businessId();
    if (!businessId) return;
    this.orderApi.getIncomingOrders(businessId).subscribe(orders => this.orders.set(orders || []));
  }

  private updateOrderStatus(orderId: string | number, status: Order['delivery_status']): void {
    this.orders.update(current => current.map(order => (order.order_id === orderId ? { ...order, delivery_status: status } : order)));
  }
}
