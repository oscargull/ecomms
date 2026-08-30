import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Public-facing statistics page for visitors
 */
@Component({
  selector: 'app-stats-page',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stats-page">
      <h1>Platform Statistics</h1>
      <p class="subtitle">Real-time insights from our marketplace</p>

      <div class="public-stats">
        <div class="stat-highlight">
          <span class="number">{{ publicStats.totalProducts }}</span>
          <span class="label">Products Listed</span>
        </div>
        <div class="stat-highlight">
          <span class="number">{{ publicStats.totalStores }}</span>
          <span class="label">Active Stores</span>
        </div>
        <div class="stat-highlight">
          <span class="number">{{ publicStats.totalOrders }}</span>
          <span class="label">Orders Completed</span>
        </div>
      </div>

      <div class="trending-section">
        <h3>Trending Now</h3>
        <!-- Trending products/stores -->
      </div>
    </div>
  `,
  styles: [`
    .stats-page {
      max-width: 1000px;
      margin: 0 auto;
      padding: 40px 20px;
      text-align: center;
    }
    .subtitle {
      color: #666;
      margin-bottom: 40px;
    }
    .public-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
      margin-bottom: 60px;
    }
    .stat-highlight {
      padding: 40px 20px;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
      color: white;
      border-radius: 12px;
    }
    .stat-highlight .number {
      display: block;
      font-size: 48px;
      font-weight: 700;
      margin-bottom: 8px;
    }
    .stat-highlight .label {
      font-size: 16px;
      opacity: 0.9;
    }
  `]
})
export class StatsPageComponent {
  publicStats = {
    totalProducts: 0,
    totalStores: 0,
    totalOrders: 0
  };
}
