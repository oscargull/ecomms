import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  template: /*html*/ `
    <div [class]="containerClasses">
      <div
        class="animate-spin rounded-full border-4 border-muted border-t-primary"
        [style.width.px]="size"
        [style.height.px]="size"
      ></div>
      @if (message) {
        <span class="text-sm text-muted-foreground">{{ message }}</span>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadingSpinnerComponent {
  @Input() size = 40;
  @Input() message = '';
  @Input() inline = false;

  get containerClasses(): string {
    return this.inline
      ? 'inline-flex items-center gap-2'
      : 'flex flex-col items-center justify-center gap-2';
  }
}
