import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * User's order history page
 */
@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="my-orders-page">
      <h2>My Orders</h2>
      <div class="orders-list">
        <!-- Order cards -->
      </div>
    </div>
  `,
  styles: [`
    .my-orders-page {
      padding: 20px 0;
    }
    .orders-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
  `]
})
export class MyOrdersComponent {}
