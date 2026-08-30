import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Responsive grid container for cards/items
 */
@Component({
  selector: 'app-grid-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="grid-container" [class]="'cols-' + columns"
         [style.gap.px]="gap">
      <ng-content></ng-content>
    </div>
  `,
  styles: [`
    .grid-container {
      display: grid;
    }
    .cols-1 { grid-template-columns: 1fr; }
    .cols-2 { grid-template-columns: repeat(2, 1fr); }
    .cols-3 { grid-template-columns: repeat(3, 1fr); }
    .cols-4 { grid-template-columns: repeat(4, 1fr); }
    .cols-5 { grid-template-columns: repeat(5, 1fr); }
    .cols-6 { grid-template-columns: repeat(6, 1fr); }

    @media (max-width: 1200px) {
      .cols-5, .cols-6 { grid-template-columns: repeat(4, 1fr); }
    }
    @media (max-width: 992px) {
      .cols-4, .cols-5, .cols-6 { grid-template-columns: repeat(3, 1fr); }
    }
    @media (max-width: 768px) {
      .cols-3, .cols-4, .cols-5, .cols-6 { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 576px) {
      .cols-2, .cols-3, .cols-4, .cols-5, .cols-6 { grid-template-columns: 1fr; }
    }
  `]
})
export class GridContainerComponent {
  @Input() columns: 1 | 2 | 3 | 4 | 5 | 6 = 3;
  @Input() gap = 16;
}
