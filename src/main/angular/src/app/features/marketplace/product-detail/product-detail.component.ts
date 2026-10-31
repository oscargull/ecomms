import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [TranslocoModule, HlmButtonImports],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <div class="grid grid-cols-1 gap-10 md:grid-cols-2">
        <div class="aspect-square overflow-hidden rounded-xl border border-border bg-muted">
          <!-- Product image gallery -->
        </div>
        <div class="space-y-4">
          <h1 class="text-2xl font-bold text-foreground">{{ product?.title }}</h1>
          <p class="text-2xl font-semibold text-primary">\${{ product?.price }}</p>
          <p class="text-muted-foreground">{{ product?.description }}</p>
          <button hlmBtn (click)="addToCart()">
            {{ t('product.addToCart') }}
          </button>
        </div>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetailComponent {
  @Input() id!: string;
  product: any; // TODO: Define Product interface

  addToCart(): void {
    // TODO: Implement via CartService
  }
}
