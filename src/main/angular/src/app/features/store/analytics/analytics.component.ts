import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { AuthService } from '../../../core/services/state/auth.service';
import { BusinessApiService, BusinessStats } from '../../../core/services/api/business-api.service';

const STATUSES = ['PENDING', 'CONFIRMED', 'PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

@Component({
  selector: 'app-analytics',
  imports: [TranslocoModule, DecimalPipe],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <section class="space-y-6 p-6">
        <h2 class="text-2xl font-bold text-foreground">{{ t('store.analytics') }}</h2>

        @if (failed()) {
          <p class="text-sm text-destructive">{{ t('common.error') }}</p>
        } @else if (stats(); as s) {
          @if (s.totalOrders) {
            <dl class="grid grid-cols-2 gap-0.5 border-2 border-border bg-border lg:grid-cols-4">
              @for (f of figures(); track f.key) {
                <div [class]="$first ? 'bg-signal p-5 text-signal-foreground' : 'bg-card p-5 text-card-foreground'">
                  <dt class="font-mono text-[11px] font-bold uppercase tracking-[0.08em]">{{ t('store.stats.' + f.key) }}</dt>
                  <dd class="mt-2 text-2xl font-bold tabular-nums">{{ f.value | number: f.format }}{{ f.unit }}</dd>
                </div>
              }
            </dl>

            <div class="grid gap-6 lg:grid-cols-[2fr_1fr]">
              <div class="border-2 border-border bg-card p-5">
                <h3 class="mb-4 font-semibold text-card-foreground">{{ t('store.stats.topProducts') }}</h3>
                <ol class="space-y-4">
                  @for (p of s.topProducts; track p.productId) {
                    <li>
                      <div class="flex items-baseline justify-between gap-3 text-sm">
                        <span class="min-w-0 truncate font-medium">{{ p.title }}</span>
                        <span class="shrink-0 tabular-nums">
                          <span class="text-muted-foreground">{{ p.soldQuantity }} {{ t('store.stats.units') }} ·</span>
                          {{ p.totalRevenue | number: '1.2-2' }} €
                        </span>
                      </div>
                      <div class="mt-1.5 h-4 border-2 border-border bg-background" aria-hidden="true">
                        <div class="h-full bg-signal" [style.width.%]="(p.soldQuantity / maxSold()) * 100"></div>
                      </div>
                    </li>
                  }
                </ol>
              </div>

              <div class="border-2 border-border bg-card p-5">
                <h3 class="mb-4 font-semibold text-card-foreground">{{ t('store.stats.byStatus') }}</h3>
                <dl>
                  @for (st of statuses(); track st.name) {
                    <div class="flex justify-between border-b border-border py-2.5 text-sm last:border-b-0">
                      <dt>{{ t('store.stats.status.' + st.name) }}</dt>
                      <dd class="font-bold tabular-nums">{{ st.count }}</dd>
                    </div>
                  }
                </dl>
              </div>
            </div>
          } @else {
            <p class="text-sm text-muted-foreground">{{ t('store.stats.empty') }}</p>
          }
        }
      </section>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnalyticsComponent implements OnInit {
  protected readonly stats = signal<BusinessStats | null>(null);
  protected readonly failed = signal(false);

  protected readonly figures = computed(() => {
    const s = this.stats();
    if (!s) return [];
    // cancelled orders don't add to the sales, so they stay out of the average too
    const sold = s.totalOrders - (s.ordersByStatus['CANCELLED'] ?? 0);
    return [
      { key: 'last30Days', value: s.salesLast30Days, format: '1.2-2', unit: ' €' },
      { key: 'totalSales', value: s.totalSales, format: '1.2-2', unit: ' €' },
      { key: 'orders', value: s.totalOrders, format: '1.0-0', unit: '' },
      { key: 'averageOrder', value: sold ? s.totalSales / sold : 0, format: '1.2-2', unit: ' €' },
    ];
  });
  protected readonly maxSold = computed(() =>
    Math.max(1, ...(this.stats()?.topProducts.map((p) => p.soldQuantity) ?? [])),
  );
  protected readonly statuses = computed(() => {
    const counts = this.stats()?.ordersByStatus ?? {};
    return STATUSES.filter((name) => counts[name]).map((name) => ({ name, count: counts[name] }));
  });

  private readonly auth = inject(AuthService);
  private readonly businessApi = inject(BusinessApiService);

  ngOnInit(): void {
    const businessId = this.auth.businessId();
    if (!businessId) return;
    this.businessApi.getStatistics(Number(businessId)).subscribe({
      next: (s) => this.stats.set(s),
      error: () => this.failed.set(true),
    });
  }
}
