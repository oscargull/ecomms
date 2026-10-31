import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { LiveDeliveryMapComponent } from './live-delivery-map.component';

type EntregasTab = 'live' | 'history' | 'performance';

@Component({
  selector: 'app-admin-entregas',
  imports: [TranslocoModule, LiveDeliveryMapComponent],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <section class="space-y-4 p-6">
        <div class="flex gap-2">
          @for (tab of tabs; track tab) {
            <button
              type="button"
              (click)="activeTab.set(tab)"
              class="rounded-md px-4 py-2 text-sm font-medium"
              [class.bg-primary]="activeTab() === tab"
              [class.text-primary-foreground]="activeTab() === tab"
              [class.text-muted-foreground]="activeTab() !== tab"
            >
              {{ t('admin.entregas.tabs.' + tab) }}
            </button>
          }
        </div>
        @if (activeTab() === 'live') {
          <app-live-delivery-map />
        } @else {
          <p class="text-muted-foreground">{{ t('admin.entregas.comingSoon') }}</p>
        }
      </section>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminEntregasComponent {
  protected readonly tabs: EntregasTab[] = ['live', 'history', 'performance'];
  protected readonly activeTab = signal<EntregasTab>('live');
}
