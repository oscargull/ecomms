import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { ButtonComponent } from '../../../shared/components/ui/button/button.component';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [TranslocoModule, ButtonComponent],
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
          <app-button variant="primary" class="mt-4 w-full" (onClick)="checkout()">
            {{ t('cart.checkout') }}
          </app-button>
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
