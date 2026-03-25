import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../../../../core/services/api/product-api.service';
import { StockBadgeComponent } from '../../ui/stock-badge/stock-badge.component';

/**
 * Product card component for displaying product information
 */
@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, StockBadgeComponent],
  template: `
    <div class="product-card" (click)="onCardClick()">
      <div class="product-image" *ngIf="product.imagenUrl">
        <img [src]="product.imagenUrl" [alt]="product.nombre" />
      </div>
      <div class="product-info">
        <h4 class="product-name">{{ product.nombre }}</h4>
        <p class="product-description" *ngIf="product.descripcion">
          {{ product.descripcion | slice:0:100 }}{{ product.descripcion.length > 100 ? '...' : '' }}
        </p>
        <div class="product-footer">
          <span class="product-price">\${{ product.precio | number:'1.2-2' }}</span>
          <app-stock-badge [stock]="product.stock"></app-stock-badge>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .product-card {
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      overflow: hidden;
      cursor: pointer;
      transition: box-shadow 0.2s;
    }
    .product-card:hover {
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
    .product-image img {
      width: 100%;
      height: 200px;
      object-fit: cover;
    }
    .product-info {
      padding: 16px;
    }
    .product-name {
      margin: 0 0 8px;
      font-size: 16px;
    }
    .product-description {
      color: #666;
      font-size: 14px;
      margin: 0 0 12px;
    }
    .product-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .product-price {
      font-size: 18px;
      font-weight: 600;
      color: #2196F3;
    }
  `]
})
export class ProductCardComponent {
  @Input() product!: Product;
  @Output() select = new EventEmitter<Product>();

  onCardClick(): void {
    this.select.emit(this.product);
  }
}
