import { ChangeDetectionStrategy, Component } from '@angular/core';
import { StoreMapComponent } from '../../shared/components/map/store-map/store-map.component';

/** Public map: stores plus every live delivery (anonymized feed for guests). */
@Component({
  selector: 'app-public-map-page',
  imports: [StoreMapComponent],
  template: `<app-store-map
    class="block h-[calc(100vh-4rem)] w-full"
    [showDeliveries]="true"
    [pitch]="45"
    [showChat]="false"
  />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicMapPage {}
