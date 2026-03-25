import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Incoming orders for the store owner
 */
@Component({
  selector: 'app-orders-incoming',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="orders-incoming-page">
      <h2>Incoming Orders</h2>
      <div class="orders-list">
        <!-- Order cards with status update actions -->
      </div>
    </div>
  `,
  styles: [`
    .orders-incoming-page {
      padding: 20px 0;
    }
    .orders-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
  `]
})
export class OrdersIncomingComponent {}
