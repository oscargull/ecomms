import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Store inventory management page
 */
@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="inventory-page">
      <div class="page-header">
        <h2>Inventory</h2>
        <button (click)="addProduct()">Add Product</button>
      </div>
      <div class="product-list">
        <!-- Inventory table/grid -->
      </div>
    </div>
  `,
  styles: [`
    .inventory-page {
      padding: 20px 0;
    }
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }
  `]
})
export class InventoryComponent {
  addProduct(): void {
    // TODO: Open add product modal
  }
}
