import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [TranslocoModule],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <div class="space-y-8">
        <h2 class="text-2xl font-bold text-foreground">{{ t('admin.dashboard') }}</h2>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div class="rounded-xl border border-border bg-card p-6 text-center shadow-sm">
            <span class="block text-3xl font-semibold text-primary">{{ stats.users }}</span>
            <span class="text-sm text-muted-foreground">{{ t('admin.totalUsers') }}</span>
          </div>
          <div class="rounded-xl border border-border bg-card p-6 text-center shadow-sm">
            <span class="block text-3xl font-semibold text-primary">{{ stats.stores }}</span>
            <span class="text-sm text-muted-foreground">{{ t('admin.activeStores') }}</span>
          </div>
          <div class="rounded-xl border border-border bg-card p-6 text-center shadow-sm">
            <span class="block text-3xl font-semibold text-primary">{{ stats.orders }}</span>
            <span class="text-sm text-muted-foreground">{{ t('admin.ordersToday') }}</span>
          </div>
        </div>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboardComponent {
  stats = { users: 0, stores: 0, orders: 0 };
}
