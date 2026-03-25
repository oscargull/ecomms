import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Stock status badge component
 */
@Component({
  selector: 'app-stock-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="badge" [class]="badgeClass">
      {{ label }}
    </span>
  `,
  styles: [`
    .badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 500;
    }
    .in-stock { background: #d4edda; color: #155724; }
    .low-stock { background: #fff3cd; color: #856404; }
    .out-of-stock { background: #f8d7da; color: #721c24; }
  `]
})
export class StockBadgeComponent {
  @Input() stock = 0;
  @Input() threshold = 10;

  get badgeClass(): string {
    if (this.stock <= 0) return 'out-of-stock';
    if (this.stock <= this.threshold) return 'low-stock';
    return 'in-stock';
  }

  get label(): string {
    if (this.stock <= 0) return 'Sin stock';
    if (this.stock <= this.threshold) return 'Bajo stock';
    return 'Disponible';
  }
}
