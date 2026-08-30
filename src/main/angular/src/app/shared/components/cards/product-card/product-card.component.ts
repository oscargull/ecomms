import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { Product } from '../../../../core/services/api/product-api.service';
import { StockBadgeComponent } from '../../ui/stock-badge/stock-badge.component';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [SlicePipe, StockBadgeComponent],
  template: /*html*/ `
    <div
      class="cursor-pointer overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-md"
      (click)="onCardClick()"
    >
      @if (product.imageUrl) {
        <img [src]="product.imageUrl" [alt]="product.title" class="h-48 w-full object-cover" />
      }
      <div class="space-y-2 p-4">
        <h4 class="text-base font-semibold text-card-foreground">{{ product.title }}</h4>
        @if (product.description) {
          <p class="line-clamp-2 text-sm text-muted-foreground">
            {{ product.description.length > 100 ? (product.description | slice:0:100) + '...' : product.description }}
          </p>
        }
        <div class="flex items-center justify-between">
          <span class="text-lg font-semibold text-primary">\${{ product.price ?? '—' }}</span>
          @if (product.stock !== undefined) {
            <app-stock-badge [stock]="product.stock" />
          }
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductCardComponent {
  @Input() product!: Product;
  @Output() select = new EventEmitter<Product>();

  onCardClick(): void {
    this.select.emit(this.product);
  }
}
