import type { Feature, FeatureCollection } from 'geojson';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  input,
} from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import type { GeoJSONSource, Map as MapLibreMap, Popup } from 'maplibre-gl';
import { CalculatedRoute } from '../../../../features/map/services/routing.service';
import { MapComponent } from './map.component';

export interface ActiveDelivery {
  routeId: string;
  compraId?: number;
  route: CalculatedRoute; // routeCoordinates are [lat, lng]
  startPoint: [number, number];
  startedAt?: string;
}

const REMAINING = 'deliveries-remaining';
const TRAVELED = 'deliveries-traveled';
const TRUCKS = 'deliveries-trucks';
const FALLBACK_DURATION_SECONDS = 45; // same fallback as the backend auto-complete

type LngLat = [number, number];

/**
 * Animated deliveries on the parent <app-map>: three GeoJSON layers (remaining route,
 * traveled route, truck points) updated together in one animation frame loop,
 * so the cost stays flat as deliveries grow.
 */
@Component({
  selector: 'app-delivery-layer',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeliveryLayerComponent {
  readonly deliveries = input.required<ActiveDelivery[]>();

  private readonly host = inject(MapComponent);
  private readonly transloco = inject(TranslocoService);
  private readonly firstSeen = new Map<string, number>();
  private frameId: number | null = null;
  private popup: Popup | null = null;

  constructor() {
    effect(() => {
      const map = this.host.map();
      const deliveries = this.deliveries();
      if (!map) return;
      this.ensureLayers(map);
      this.stop();
      if (deliveries.length) this.animate(map, deliveries);
      else this.render(map, []);
    });
    inject(DestroyRef).onDestroy(() => {
      this.stop();
      this.popup?.remove();
    });
  }

  private animate(map: MapLibreMap, deliveries: ActiveDelivery[]): void {
    const tick = () => {
      this.render(map, deliveries);
      this.frameId = requestAnimationFrame(tick);
    };
    tick();
  }

  private stop(): void {
    if (this.frameId != null) cancelAnimationFrame(this.frameId);
    this.frameId = null;
  }

  private render(map: MapLibreMap, deliveries: ActiveDelivery[]): void {
    const remaining: Feature[] = [];
    const traveled: Feature[] = [];
    const trucks: Feature[] = [];

    for (const delivery of deliveries) {
      const path = delivery.route.routeCoordinates.map(([lat, lng]) => [lng, lat] as LngLat);
      if (!path.length) continue;
      const progress = this.progress(delivery);
      const index = Math.min(path.length - 1, Math.floor(progress * (path.length - 1)));
      const position = this.positionAt(path, progress);
      const properties = {
        compraId: delivery.compraId ?? null,
        progress: Math.round(progress * 100),
        distanceKm: (delivery.route.distance / 1000).toFixed(1),
        etaMinutes: Math.max(0, Math.round(((1 - progress) * this.durationSeconds(delivery)) / 60)),
      };
      remaining.push(line([position, ...path.slice(index + 1)]));
      traveled.push(line([...path.slice(0, index + 1), position]));
      trucks.push({
        type: 'Feature',
        properties,
        geometry: { type: 'Point', coordinates: position },
      });
    }

    (map.getSource(REMAINING) as GeoJSONSource | undefined)?.setData(collection(remaining));
    (map.getSource(TRAVELED) as GeoJSONSource | undefined)?.setData(collection(traveled));
    (map.getSource(TRUCKS) as GeoJSONSource | undefined)?.setData(collection(trucks));
  }

  private ensureLayers(map: MapLibreMap): void {
    if (map.getSource(TRUCKS)) return;
    for (const id of [REMAINING, TRAVELED, TRUCKS])
      map.addSource(id, { type: 'geojson', data: collection([]) });
    map.addLayer({
      id: REMAINING,
      type: 'line',
      source: REMAINING,
      layout: { 'line-join': 'miter', 'line-cap': 'butt' },
      paint: {
        'line-color': '#ffd23f', // --signal
        'line-width': 3,
        'line-opacity': 0.45,
        'line-dasharray': [2, 1.5],
      },
    });
    map.addLayer({
      id: TRAVELED,
      type: 'line',
      source: TRAVELED,
      layout: { 'line-join': 'miter', 'line-cap': 'butt' },
      paint: { 'line-color': '#ffd23f', 'line-width': 4 },
    });
    map.addLayer({
      id: TRUCKS,
      type: 'circle',
      source: TRUCKS,
      paint: {
        'circle-radius': 7,
        'circle-color': '#0b0b0b',
        'circle-stroke-color': '#ffd23f',
        'circle-stroke-width': 3,
      },
    });

    map.on('click', TRUCKS, (event) => {
      const feature = event.features?.[0];
      const lib = this.host.lib;
      if (!feature || !lib) return;
      const p = feature.properties as Record<string, string | number | null>;
      const t = (key: string) => this.transloco.translate(key);
      const body = document.createElement('div');
      body.style.cssText = 'min-width:170px;white-space:pre-line';
      body.innerText = [
        t('browse.map.deliveryProgress'),
        `${t('browse.map.order')}: #${p['compraId'] ?? 'N/A'}`,
        `${t('browse.map.progress')}: ${p['progress']}%`,
        `${t('browse.map.distance')}: ${p['distanceKm']} km`,
        `${t('browse.map.estimatedTime')}: ${p['etaMinutes']} min`,
      ].join('\n');
      this.popup?.remove();
      this.popup = new lib.Popup({ offset: 12 })
        .setLngLat(event.lngLat)
        .setDOMContent(body)
        .addTo(map);
    });
    map.on('mouseenter', TRUCKS, () => (map.getCanvas().style.cursor = 'pointer'));
    map.on('mouseleave', TRUCKS, () => (map.getCanvas().style.cursor = ''));
  }

  private progress(delivery: ActiveDelivery): number {
    let startedAt = delivery.startedAt ? Date.parse(delivery.startedAt) : Number.NaN;
    if (!Number.isFinite(startedAt)) {
      if (!this.firstSeen.has(delivery.routeId)) this.firstSeen.set(delivery.routeId, Date.now());
      startedAt = this.firstSeen.get(delivery.routeId)!;
    }
    const elapsed = (Date.now() - startedAt) / 1000;
    return Math.min(Math.max(elapsed / this.durationSeconds(delivery), 0), 1);
  }

  private durationSeconds(delivery: ActiveDelivery): number {
    return delivery.route.duration > 0 ? delivery.route.duration : FALLBACK_DURATION_SECONDS;
  }

  private positionAt(path: LngLat[], progress: number): LngLat {
    const scaled = progress * (path.length - 1);
    const index = Math.min(path.length - 1, Math.floor(scaled));
    const next = path[Math.min(index + 1, path.length - 1)];
    const t = scaled - index;
    return [
      path[index][0] + (next[0] - path[index][0]) * t,
      path[index][1] + (next[1] - path[index][1]) * t,
    ];
  }
}

function line(coordinates: LngLat[]): Feature {
  return { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates } };
}

function collection(features: Feature[]): FeatureCollection {
  return { type: 'FeatureCollection', features };
}
