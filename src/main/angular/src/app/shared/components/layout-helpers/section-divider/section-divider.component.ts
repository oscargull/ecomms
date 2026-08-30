import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Section divider with optional title
 */
@Component({
  selector: 'app-section-divider',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="section-divider">
      <div class="divider-line"></div>
      <span *ngIf="title" class="divider-title">{{ title }}</span>
      <div class="divider-line"></div>
    </div>
  `,
  styles: [`
    .section-divider {
      display: flex;
      align-items: center;
      gap: 16px;
      margin: 32px 0;
    }
    .divider-line {
      flex: 1;
      height: 1px;
      background: #e0e0e0;
    }
    .divider-title {
      font-size: 14px;
      text-transform: uppercase;
      color: #666;
      font-weight: 500;
    }
  `]
})
export class SectionDividerComponent {
  @Input() title = '';
}
