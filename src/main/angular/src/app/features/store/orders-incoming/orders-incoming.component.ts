import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import {
  DeliveryApiService,
  PurchaseItem,
} from '../../../core/services/api/delivery-api.service';
import { OrderApiService, Order, OrderItem } from '../../../core/services/api/order-api.service';
import { AuthService } from '../../../core/services/state/auth.service';
import { RankedRoutesModalComponent } from './ranked-routes-modal.component';
import { interval, switchMap, takeWhile, timer } from 'rxjs';

@Component({
  selector: 'app-orders-incoming',
  imports: [
    TranslocoModule,
    DecimalPipe,
    HlmButtonImports,
    HlmDialogImports,
    HlmInputImports,
    HlmLabelImports,
    RankedRoutesModalComponent,
  ],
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
                    <button hlmBtn variant="outline" size="sm" (click)="openRoutes(group.purchaseId)">{{ t('delivery.flow.viewRoutes') }}</button>
                  </div>
                  <ul class="mt-3 space-y-2">
                    @for (item of group.items; track item.purchase_item_id) {
                      <li class="flex items-center justify-between gap-3 rounded-lg border border-border p-2">
                        <span class="min-w-0 truncate text-sm text-foreground">{{ item.product_title || '#' + item.product_id }}</span>
                        <button hlmBtn variant="outline" size="sm" (click)="approve(item)">{{ t('delivery.flow.approve') }}</button>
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
                    <div class="min-w-0">
                      <p class="font-semibold text-foreground">#{{ order.order_id }} <span class="text-sm font-normal text-muted-foreground">{{ order.status }}</span></p>
                      <p class="text-sm text-muted-foreground">{{ order.order_date }}</p>
                    </div>
                    <div class="flex shrink-0 items-center gap-2">
                      <button hlmBtn variant="outline" size="sm" (click)="openDetails(order)">{{ t('delivery.flow.viewDetails') }}</button>
                      @if (isReceivable(order)) {
                        <button hlmBtn size="sm" (click)="openDetails(order)">{{ t('delivery.flow.receive') }}</button>
                      } @else if (order.delivery_status === 'PENDING') {
                        <button hlmBtn size="sm" (click)="startDelivery(order)">{{ t('delivery.flow.start') }}</button>
                      } @else if (order.delivery_status === 'IN_PROGRESS') {
                        <span class="text-sm font-medium text-primary">
                          {{ t('delivery.flow.deliveredIn') }} {{ countdown(order.order_id) }}
                        </span>
                      } @else {
                        <span class="text-sm text-muted-foreground">{{ order.delivery_status }}</span>
                      }
                    </div>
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

      <hlm-dialog [state]="detailsOpen() ? 'open' : 'closed'" (closed)="detailsOpen.set(false)">
        <hlm-dialog-content *hlmDialogPortal="let ctx" class="sm:max-w-[40rem]">
          <hlm-dialog-header>
            <h3 hlmDialogTitle>{{ t('delivery.flow.receiveTitle') }} #{{ selectedOrder()?.order_id }}</h3>
          </hlm-dialog-header>
          <div class="max-h-80 space-y-2 overflow-y-auto">
            @for (item of orderItems(); track item.order_item_id ?? item.product_id) {
              <div class="flex items-center gap-3 rounded-lg border border-border p-2">
                <div class="min-w-0 flex-1">
                  <p class="text-sm text-foreground">#{{ item.product_id }}</p>
                  <p class="text-xs text-muted-foreground">
                    {{ t('delivery.flow.ordered') }}: {{ item.quantity }} · {{ item.unit_price ?? 0 | number : '1.2-2' }} €
                  </p>
                </div>
                @if (canReceive()) {
                  <div class="flex shrink-0 items-center gap-2">
                    <label hlmLabel class="sr-only">{{ t('delivery.flow.received') }}</label>
                    <input
                      hlmInput
                      type="number"
                      min="0"
                      class="w-20"
                      [value]="receivedQty()[item.order_item_id!] ?? item.quantity"
                      (change)="setReceived(item, $any($event.target).value)"
                    />
                  </div>
                } @else {
                  <span class="shrink-0 text-sm text-muted-foreground">×{{ item.quantity }}</span>
                }
              </div>
            }
          </div>
          <hlm-dialog-footer>
            <button hlmBtn variant="outline" (click)="detailsOpen.set(false)">{{ t('common.cancel') }}</button>
            @if (canReceive()) {
              <button hlmBtn [disabled]="receiving()" (click)="receive()">
                {{ receiving() ? t('common.saving') : t('delivery.flow.confirmReceive') }}
              </button>
            }
          </hlm-dialog-footer>
        </hlm-dialog-content>
      </hlm-dialog>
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

  protected readonly detailsOpen = signal(false);
  protected readonly selectedOrder = signal<Order | null>(null);
  protected readonly orderItems = signal<OrderItem[]>([]);
  protected readonly receivedQty = signal<Record<number, number>>({});
  protected readonly receiving = signal(false);

  private readonly auth = inject(AuthService);
  private readonly deliveryApi = inject(DeliveryApiService);
  private readonly orderApi = inject(OrderApiService);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.loadPurchaseItems();
    this.loadOrders();
  }

  protected groups = signal<{ purchaseId: number; items: PurchaseItem[] }[]>([]);

  protected isReceivable(order: Order): boolean {
    return (order.status === 'IN_TRANSIT' || order.status === 'SHIPPED') && order.delivery_status === 'DELIVERED';
  }

  protected canReceive(): boolean {
    const order = this.selectedOrder();
    return !!order && this.isReceivable(order);
  }

  protected openDetails(order: Order): void {
    this.selectedOrder.set(order);
    this.detailsOpen.set(true);
    this.orderApi.getOrderDetails(order.order_id).subscribe(res => {
      const list = res?.items || [];
      this.orderItems.set(list);
      const qty: Record<number, number> = {};
      for (const i of list) {
        if (i.order_item_id != null) qty[i.order_item_id] = i.quantity;
      }
      this.receivedQty.set(qty);
    });
  }

  protected setReceived(item: OrderItem, value: string): void {
    const id = item.order_item_id!;
    this.receivedQty.update(m => ({ ...m, [id]: Math.max(0, Number(value) || 0) }));
  }

  protected receive(): void {
    const order = this.selectedOrder();
    const list = this.orderItems();
    if (!order || !list.length || this.receiving()) return;
    this.receiving.set(true);
    const payload = list.map(i => ({
      productId: i.product_id,
      quantity: this.receivedQty()[i.order_item_id!] ?? i.quantity,
      unitPrice: i.unit_price ?? 0,
    }));
    this.orderApi.receiveOrder(order.order_id, payload).subscribe({
      next: () => {
        this.receiving.set(false);
        this.detailsOpen.set(false);
        this.loadOrders();
      },
      error: () => this.receiving.set(false),
    });
  }

  protected openRoutes(purchaseId: number): void {
    this.selectedPurchaseId.set(purchaseId);
    this.routesOpen.set(true);
  }

  // Route choice is view-only while the route-ranking model is being redone: the delivery
  // starts on the last item approval with the backend's own route. planRoute ignored the pick anyway.
  protected confirmRoute(): void {
    // this.deliveryApi.planRoute(this.selectedPurchaseId()).subscribe();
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
