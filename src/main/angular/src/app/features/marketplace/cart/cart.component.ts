import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [TranslocoModule, HlmButtonImports],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <div class="mx-auto max-w-2xl space-y-6">
        <h2 class="text-2xl font-bold text-foreground">{{ t('cart.title') }}</h2>

        <div class="space-y-4">
          <!-- Cart items slot -->
        </div>

        <div class="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div class="flex items-center justify-between">
            <span class="text-lg font-semibold text-foreground">{{ t('cart.total') }}</span>
            <span class="text-xl font-bold text-primary">\${{ total() }}</span>
          </div>
          <button hlmBtn class="mt-4 w-full" (click)="checkout()">
            {{ t('cart.checkout') }}
          </button>
        </div>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartComponent {
  total(): number {
    return 0; // TODO: Get from CartService
  }

  checkout(): void {
    // TODO: Navigate to checkout
  }
}
