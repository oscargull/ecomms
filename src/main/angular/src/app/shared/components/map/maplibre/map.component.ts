import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import type { Map as MapLibreMap } from 'maplibre-gl';
import {
  ZAMORA_BOUNDS,
  ZAMORA_CENTER,
} from '../../../../features/map/services/business-marker.service';
import { BASE_STYLE, loadMapStyle } from './map-style';

export type MapLibre = typeof import('maplibre-gl');

/**
 * Base MapLibre map. Layer components and directives placed inside
 * <app-map>…</app-map> inject this component and react to `map()`, so there is
 * no init() handshake: they render as soon as the style has loaded.
 * Coordinates in inputs/outputs stay [lat, lng] like the rest of the app.
 */
@Component({
  selector: 'app-map',
  template: `
    <div #container style="position: absolute; inset: 0"></div>
    @if (unsupported()) {
      <div
        role="alert"
        class="absolute inset-0 grid place-items-center bg-muted p-6 text-center text-sm text-muted-foreground"
      >
        This map needs WebGL, which this browser has turned off.
      </div>
    }
    <ng-content />
  `,
  host: { class: 'relative block h-full w-full' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapComponent {
  readonly center = input<[number, number]>(ZAMORA_CENTER);
  readonly zoom = input(15);
  readonly pitch = input(0);
  readonly mapClick = output<{ lat: number; lng: number }>();

  /** The loaded map (null until its style is ready, and during SSR). */
  readonly map = signal<MapLibreMap | null>(null);
  /** The maplibre-gl module, loaded lazily in the browser. Set before `map`. */
  lib: MapLibre | null = null;
  /** True when the browser can't give MapLibre a WebGL context. */
  readonly unsupported = signal(false);

  private readonly container = viewChild.required<ElementRef<HTMLDivElement>>('container');
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    let destroyed = false;
    this.destroyRef.onDestroy(() => (destroyed = true));
    afterNextRender(async () => {
      const [lib, style] = await Promise.all([
        import('maplibre-gl'),
        loadMapStyle().catch(() => BASE_STYLE), // recolour failed: plain dark style
      ]);
      if (destroyed) return;
      this.lib = lib;
      const [lat, lng] = this.center();
      const { southWest, northEast } = ZAMORA_BOUNDS;
      let map: MapLibreMap;
      try {
        map = new lib.Map({
          container: this.container().nativeElement,
          style,
          center: [lng, lat],
          zoom: this.zoom(),
          pitch: this.pitch(),
          maxBounds: [
            [southWest[1], southWest[0]],
            [northEast[1], northEast[0]],
          ],
          attributionControl: { compact: true },
        });
      } catch {
        this.unsupported.set(true); // WebGL disabled or unavailable
        return;
      }
      map.addControl(new lib.NavigationControl({ visualizePitch: true }), 'top-right');
      map.on('click', (event) =>
        this.mapClick.emit({ lat: event.lngLat.lat, lng: event.lngLat.lng }),
      );
      map.once('load', () => this.map.set(map));
      this.destroyRef.onDestroy(() => map.remove());
    });
  }
}
