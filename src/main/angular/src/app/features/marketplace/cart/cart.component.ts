import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Shopping cart page
 */
@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="cart-page">
      <h2>Shopping Cart</h2>
      <div class="cart-items">
        <!-- Cart item list -->
      </div>
      <div class="cart-summary">
        <p>Total: \${{ total() }}</p>
        <button (click)="checkout()">Proceed to Checkout</button>
      </div>
    </div>
  `,
  styles: [`
    .cart-page {
      max-width: 800px;
      margin: 0 auto;
    }
    .cart-summary {
      margin-top: 24px;
      padding: 20px;
      background: #f5f5f5;
      border-radius: 8px;
    }
  `]
})
export class CartComponent {
  total() {
    return 0; // TODO: Get from CartService
  }

  checkout(): void {
    // TODO: Navigate to checkout
  }
}
