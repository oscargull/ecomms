import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  template: /*html*/ `
    <header class="flex items-start justify-between border-b border-border pb-6">
      <div>
        <h1 class="text-2xl font-semibold text-foreground">{{ title }}</h1>
        @if (subtitle) {
          <p class="mt-2 text-base text-muted-foreground">{{ subtitle }}</p>
        }
      </div>
      @if (hasActions) {
        <div class="flex gap-3">
          <ng-content select="[actions]"></ng-content>
        </div>
      }
    </header>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHeaderComponent {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() hasActions = false;
}
