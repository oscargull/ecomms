import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-grid-container',
  standalone: true,
  template: /*html*/ `
    <div [class]="gridClasses">
      <ng-content></ng-content>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GridContainerComponent {
  @Input() columns: 1 | 2 | 3 | 4 | 5 | 6 = 3;
  @Input() gap = 16;

  get gridClasses(): string {
    const colMap: Record<number, string> = {
      1: 'grid-cols-1',
      2: 'grid-cols-1 sm:grid-cols-2',
      3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
      4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
      5: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5',
      6: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6',
    };
    return `grid ${colMap[this.columns] || colMap[3]}`;
  }
}
