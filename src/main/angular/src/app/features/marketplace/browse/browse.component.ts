import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GridContainerComponent } from '../../../shared/components/layout-helpers/grid-container/grid-container.component';

/**
 * Product/Store browsing marketplace page
 */
@Component({
  selector: 'app-browse',
  standalone: true,
  imports: [CommonModule, GridContainerComponent],
  template: `
    <div class="browse-page">
      <div class="filters">
        <!-- Search, category filters -->
      </div>
      <app-grid-container [columns]="4">
        <!-- Product cards -->
      </app-grid-container>
    </div>
  `,
  styles: [`
    .browse-page {
      padding: 20px 0;
    }
    .filters {
      margin-bottom: 24px;
    }
  `]
})
export class BrowseComponent {}
