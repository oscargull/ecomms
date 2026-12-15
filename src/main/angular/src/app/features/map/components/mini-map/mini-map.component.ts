import type { Feature } from 'geojson';
import { ChangeDetectionStrategy, Component, effect, input, viewChild } from '@angular/core';
import { MapComponent } from '../../../../shared/components/map/maplibre/map.component';

/** Small read-only map showing one route (geometry is [lat, lng]). */
@Component({
  selector: 'app-mini-map',
  imports: [MapComponent],
  template: /*html*/ `
    <div class="h-40 w-full overflow-hidden rounded-lg border border-border">
      <app-map [zoom]="13" />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MiniMapComponent {
  readonly geometry = input.required<[number, number][]>();
  private readonly host = viewChild.required(MapComponent);

  constructor() {
    effect(() => {
      const map = this.host().map();
      const lib = this.host().lib;
      const path = this.geometry().map(([lat, lng]) => [lng, lat] as [number, number]);
      if (!map || !lib || !path.length) return;

      const data: Feature = {
        type: 'Feature',
        properties: {},
        geometry: { type: 'LineString', coordinates: path },
      };
      if (map.getSource('route'))
        (map.getSource('route') as import('maplibre-gl').GeoJSONSource).setData(data);
      else {
        map.addSource('route', { type: 'geojson', data });
        map.addLayer({
          id: 'route',
          type: 'line',
          source: 'route',
          paint: { 'line-color': '#3b82f6', 'line-width': 4 },
        });
        new lib.Marker({ color: '#16a34a', scale: 0.7 }).setLngLat(path[0]).addTo(map);
        new lib.Marker({ color: '#dc2626', scale: 0.7 })
          .setLngLat(path[path.length - 1])
          .addTo(map);
      }
      const bounds = path.reduce(
        (b, point) => b.extend(point),
        new lib.LngLatBounds(path[0], path[0]),
      );
      map.fitBounds(bounds, { padding: 24, duration: 0 });
    });
  }
}
