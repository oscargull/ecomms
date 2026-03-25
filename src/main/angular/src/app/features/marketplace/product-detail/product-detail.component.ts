import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Individual product detail page
 */
@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="product-detail-page">
      <div class="product-images">
        <!-- Product image gallery -->
      </div>
      <div class="product-info">
        <h1>{{ product?.nombre }}</h1>
        <p class="price">\${{ product?.precio }}</p>
        <p class="description">{{ product?.descripcion }}</p>
        <button (click)="addToCart()">Add to Cart</button>
      </div>
    </div>
  `,
  styles: [`
    .product-detail-page {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
    }
    .price {
      font-size: 24px;
      color: #2196F3;
      font-weight: 600;
    }
  `]
})
export class ProductDetailComponent {
  @Input() id!: string;
  product: any; // TODO: Define Product interface

  addToCart(): void {
    // TODO: Implement via CartService
  }
}
