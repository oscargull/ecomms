import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GridContainerComponent } from '../../../shared/components/layout-helpers/grid-container/grid-container.component';

/**
 * User's favorite products/stores page
 */
@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, GridContainerComponent],
  template: `
    <div class="favorites-page">
      <h2>My Favorites</h2>
      <app-grid-container [columns]="4">
        <!-- Favorite product cards -->
      </app-grid-container>
    </div>
  `,
  styles: [`
    .favorites-page {
      padding: 20px 0;
    }
  `]
})
export class FavoritesComponent {}
