import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Order } from '../../../../core/services/api/order-api.service';

/**
 * Order card component for displaying order information
 */
@Component({
  selector: 'app-order-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="order-card">
      <div class="order-header">
        <span class="order-id">#{{ order.order_id | slice:0:8 }}</span>
        <span class="order-status" [class]="'status-' + order.status.toLowerCase()">
          {{ order.status }}
        </span>
      </div>
      <div class="order-body">
        <p class="order-date">{{ order.order_date | date:'medium' }}</p>
        <p class="order-total">Total: \${{ order.total_price | number:'1.2-2' }}</p>
      </div>
    </div>
  `,
  styles: [`
    .order-card {
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 12px;
    }
    .order-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .order-id {
      font-weight: 600;
      color: #666;
    }
    .order-status {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      text-transform: uppercase;
    }
    .status-pendiente { background: #fff3cd; color: #856404; }
    .status-en-proceso { background: #cce5ff; color: #004085; }
    .status-entregado { background: #d4edda; color: #155724; }
    .status-cancelado { background: #f8d7da; color: #721c24; }
    .order-total {
      font-size: 18px;
      font-weight: 600;
      color: #2196F3;
      margin: 0;
    }
    .order-date {
      color: #666;
      font-size: 14px;
      margin: 0 0 8px;
    }
  `]
})
export class OrderCardComponent {
  @Input() order!: Order;
}
