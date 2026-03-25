import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Page header component with title and actions
 */
@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="page-header">
      <div class="header-content">
        <h1 class="page-title">{{ title }}</h1>
        <p class="page-subtitle" *ngIf="subtitle">{{ subtitle }}</p>
      </div>
      <div class="header-actions" *ngIf="hasActions">
        <ng-content select="[actions]"></ng-content>
      </div>
    </header>
  `,
  styles: [`
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 24px 0;
      border-bottom: 1px solid #e0e0e0;
      margin-bottom: 24px;
    }
    .page-title {
      margin: 0;
      font-size: 28px;
      font-weight: 600;
    }
    .page-subtitle {
      margin: 8px 0 0;
      color: #666;
      font-size: 16px;
    }
    .header-actions {
      display: flex;
      gap: 12px;
    }
  `]
})
export class PageHeaderComponent {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() hasActions = false;
}
