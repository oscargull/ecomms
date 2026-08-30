import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-section-divider',
  standalone: true,
  template: /*html*/ `
    <div class="my-8 flex items-center gap-4">
      <div class="h-px flex-1 bg-border"></div>
      @if (title) {
        <span class="text-xs font-medium uppercase tracking-wider text-muted-foreground">{{ title }}</span>
      }
      <div class="h-px flex-1 bg-border"></div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SectionDividerComponent {
  @Input() title = '';
}
