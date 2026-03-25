import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Admin-only dashboard with platform management
 */
@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="admin-dashboard">
      <h2>Admin Dashboard</h2>
      <div class="admin-stats">
        <div class="stat-card">
          <span class="stat-value">{{ stats.users }}</span>
          <span class="stat-label">Total Users</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">{{ stats.stores }}</span>
          <span class="stat-label">Active Stores</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">{{ stats.orders }}</span>
          <span class="stat-label">Orders Today</span>
        </div>
      </div>
      <div class="admin-actions">
        <!-- User management, moderation, system settings -->
      </div>
    </div>
  `,
  styles: [`
    .admin-dashboard {
      padding: 20px 0;
    }
    .admin-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      margin-bottom: 32px;
    }
    .stat-card {
      background: white;
      padding: 24px;
      border-radius: 8px;
      text-align: center;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .stat-value {
      display: block;
      font-size: 32px;
      font-weight: 600;
      color: #2196F3;
    }
    .stat-label {
      color: #666;
      font-size: 14px;
    }
  `]
})
export class AdminDashboardComponent {
  stats = {
    users: 0,
    stores: 0,
    orders: 0
  };
}
