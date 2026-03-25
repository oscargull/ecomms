import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

/**
 * Checkout flow page
 */
@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="checkout-page">
      <h2>Checkout</h2>
      <form [formGroup]="checkoutForm" (ngSubmit)="onSubmit()">
        <!-- Shipping info, payment method -->
      </form>
    </div>
  `,
  styles: [`
    .checkout-page {
      max-width: 600px;
      margin: 0 auto;
    }
  `]
})
export class CheckoutComponent {
  checkoutForm;

  constructor(private fb: FormBuilder) {
    this.checkoutForm = this.fb.group({
      address: ['', Validators.required],
      paymentMethod: ['', Validators.required]
    });
  }

  onSubmit(): void {
    // TODO: Process order via OrderApiService
  }
}
