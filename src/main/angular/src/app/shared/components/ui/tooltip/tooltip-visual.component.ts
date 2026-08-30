import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-tooltip-visual',
  template: `{{ text() }}`,
  host: {
    role: 'tooltip',
    class: 'block rounded-md bg-foreground px-2 py-1 text-xs text-background shadow-md whitespace-nowrap',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TooltipVisualComponent {
  readonly text = input.required<string>();
}
