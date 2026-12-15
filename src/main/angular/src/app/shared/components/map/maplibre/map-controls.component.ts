import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'app-map-controls',
  imports: [TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: /*html*/ `
    <!-- Active deliveries counter -->
    @if (deliveryCount() > 0) {
      <div class="fixed right-4 top-4 z-20">
        <span
          class="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-1.5 text-sm font-semibold text-white shadow-lg"
        >
          🚚 {{ deliveryCount() }} {{ 'delivery.activeCount' | transloco }}
        </span>
      </div>
    }

    <!-- Test delivery button -->
    <div
      class="fixed right-4 z-20"
      [class.top-14]="deliveryCount() > 0"
      [class.top-4]="deliveryCount() === 0"
    >
      <button
        (click)="testDelivery.emit()"
        [disabled]="testing()"
        class="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold text-white shadow-lg transition-colors"
        [class.bg-green-600]="!testing()"
        [class.bg-gray-500]="testing()"
        [class.cursor-not-allowed]="testing()"
      >
        @if (testing()) {
          <span>⏳ {{ 'delivery.testing' | transloco }}</span>
        } @else {
          <span>🚚 {{ 'delivery.test' | transloco }}</span>
        }
      </button>
    </div>
  `,
})
export class MapControlsComponent {
  deliveryCount = input(0);
  testing = input(false);
  testDelivery = output<void>();
}
