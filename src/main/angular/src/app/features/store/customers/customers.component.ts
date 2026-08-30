import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Store customer list/management page
 */
@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="customers-page">
      <h2>My Customers</h2>
      <div class="customers-list">
        <!-- Customer list with purchase history -->
      </div>
    </div>
  `,
  styles: [`
    .customers-page {
      padding: 20px 0;
    }
  `]
})
export class CustomersComponent {}
