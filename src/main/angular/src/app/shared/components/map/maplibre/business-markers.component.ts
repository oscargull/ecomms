import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  output,
} from '@angular/core';
import type { Marker } from 'maplibre-gl';
import { Business } from '../../../../core/services/api/business-api.service';
import { getNegocioIconPath } from '../../../../features/map/services/business-marker.service';
import { MapComponent } from './map.component';

/** Store icons on the parent <app-map>; clicking one emits `storeSelected`. */
@Component({
  selector: 'app-business-markers',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BusinessMarkersComponent {
  readonly businesses = input.required<Business[]>();
  readonly storeSelected = output<Business>();

  private readonly host = inject(MapComponent);
  private markers: Marker[] = [];

  constructor() {
    effect(() => {
      const map = this.host.map();
      const businesses = this.businesses();
      this.clear();
      const lib = this.host.lib;
      if (!map || !lib) return;

      for (const business of businesses) {
        const lat = Number(business.latitude ?? business.location?.latitude);
        const lng = Number(business.longitude ?? business.location?.longitude);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

        // ponytail: PNG category icons inside a paper tile until the SVG set lands.
        const icon = document.createElement('button');
        icon.type = 'button';
        icon.className = 'store-marker';
        icon.title = business.name || 'Store';
        icon.setAttribute('aria-label', business.name || 'Store');
        const img = document.createElement('img');
        img.src = getNegocioIconPath(business.type);
        img.alt = '';
        icon.append(img);
        icon.addEventListener('click', (event) => {
          event.stopPropagation(); // don't also trigger map-click handlers (POI detection)
          this.storeSelected.emit(business);
        });
        this.markers.push(
          new lib.Marker({ element: icon, anchor: 'bottom' }).setLngLat([lng, lat]).addTo(map),
        );
      }
    });
    inject(DestroyRef).onDestroy(() => this.clear());
  }

  private clear(): void {
    this.markers.forEach((marker) => marker.remove());
    this.markers = [];
  }
}
