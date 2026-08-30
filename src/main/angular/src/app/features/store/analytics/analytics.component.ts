import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [TranslocoModule],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <div class="space-y-6">
        <h2 class="text-2xl font-bold text-foreground">{{ t('store.analytics') }}</h2>
        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div class="rounded-xl border border-border bg-card p-5 shadow-sm">
            <h4 class="mb-4 font-semibold text-card-foreground">Sales Overview</h4>
            <!-- Sales chart -->
          </div>
          <div class="rounded-xl border border-border bg-card p-5 shadow-sm">
            <h4 class="mb-4 font-semibold text-card-foreground">Top Products</h4>
            <!-- Top products list -->
          </div>
        </div>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnalyticsComponent {}
