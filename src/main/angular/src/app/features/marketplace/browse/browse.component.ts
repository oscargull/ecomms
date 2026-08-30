import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Business } from '../../../core/services/api/business-api.service';
import { StoreMapComponent } from '../../../shared/components/map/store-map/store-map.component';
import { SidebarComponent } from '../../browse/components/sidebar/sidebar.component';

@Component({
  selector: 'app-browse',
  standalone: true,
  imports: [StoreMapComponent, SidebarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: /*html*/ `
    <div class="relative h-screen w-full overflow-hidden">
      <app-store-map
        [(showDeliveries)]="showDeliveries"
        [(storeSelected)]="selectedStore"
        [showDeliveryControls]="true"
        (businessesChanged)="businesses.set($event)"
      />

      <app-browse-sidebar
        [businesses]="businesses()"
        [isOpen]="sidebarOpen()"
        [deliveriesEnabled]="showDeliveries()"
        (toggle)="sidebarOpen.set(!$event)"
        (deliveriesVisible)="showDeliveries.set($event)"
        (storeSelected)="selectedStore.set($event)"
      />
    </div>
  `,
})
export class BrowseComponent {
  readonly businesses = signal<Business[]>([]);
  readonly selectedStore = signal<Business | null>(null);
  readonly sidebarOpen = signal(true);
  readonly showDeliveries = signal(false);
}
