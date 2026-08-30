import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'app-stats-page',
  standalone: true,
  imports: [TranslocoModule],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <div class="mx-auto max-w-5xl space-y-12 px-5 py-10 text-center">
        <div>
          <h1 class="text-3xl font-bold text-foreground">{{ t('stats.title') }}</h1>
          <p class="mt-2 text-muted-foreground">Real-time insights from our marketplace</p>
        </div>

        <div class="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div class="rounded-xl bg-gradient-to-br from-primary/90 to-primary/70 p-10 text-primary-foreground">
            <span class="mb-2 block text-5xl font-bold">{{ publicStats.totalProducts }}</span>
            <span class="text-base opacity-90">{{ t('stats.productsListed') }}</span>
          </div>
          <div class="rounded-xl bg-gradient-to-br from-primary/90 to-primary/70 p-10 text-primary-foreground">
            <span class="mb-2 block text-5xl font-bold">{{ publicStats.totalStores }}</span>
            <span class="text-base opacity-90">{{ t('stats.activeStores') }}</span>
          </div>
          <div class="rounded-xl bg-gradient-to-br from-primary/90 to-primary/70 p-10 text-primary-foreground">
            <span class="mb-2 block text-5xl font-bold">{{ publicStats.totalOrders }}</span>
            <span class="text-base opacity-90">{{ t('stats.ordersCompleted') }}</span>
          </div>
        </div>

        <div>
          <h3 class="text-xl font-semibold text-foreground">{{ t('stats.trending') }}</h3>
          <!-- Trending products/stores -->
        </div>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatsPageComponent {
  publicStats = { totalProducts: 0, totalStores: 0, totalOrders: 0 };
}
