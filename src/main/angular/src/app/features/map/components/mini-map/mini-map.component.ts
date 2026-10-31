import { ChangeDetectionStrategy, Component, input, viewChild } from '@angular/core';
import { LeafletMapComponent } from '../../../../shared/components/map/leaflet-map/leaflet-map.component';

@Component({
  selector: 'app-mini-map',
  imports: [LeafletMapComponent],
  template: /*html*/ `
    <div class="h-40 w-full overflow-hidden rounded-lg border border-border">
      <app-leaflet-map [zoom]="13" (mapReady)="onMapReady($event)" />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MiniMapComponent {
  readonly geometry = input.required<[number, number][]>();
  private readonly mapComponent = viewChild.required(LeafletMapComponent);

  protected onMapReady(map: any): void {
    const leaflet = this.mapComponent().getLeaflet();
    if (!leaflet) return;
    const coordinates = this.geometry();
    if (!coordinates.length) return;

    leaflet.polyline(coordinates, { color: '#3b82f6', weight: 4 }).addTo(map);
    const icon = leaflet.divIcon({ html: '📍', className: '', iconSize: [18, 18], iconAnchor: [9, 9] });
    leaflet.marker(coordinates[0], { icon }).addTo(map);
    leaflet.marker(coordinates[coordinates.length - 1], { icon }).addTo(map);
    map.fitBounds(leaflet.latLngBounds(coordinates));
  }
}
