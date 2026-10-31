import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Inject,
  NgZone,
  PLATFORM_ID,
  effect,
  inject,
  input,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TranslocoService } from '@jsverse/transloco';
import { CalculatedRoute } from '../../../../features/map/services/routing.service';
import { createDeliveryIcon } from '../../../../features/map/services/business-marker.service';

export interface ActiveDelivery {
  routeId: string;
  compraId?: number;
  route: CalculatedRoute;
  startPoint: [number, number];
  startedAt?: string;
}

interface AnimationState {
  startMarker: any;
  truckMarker: any;
  traveledLine: any;
  remainingLine: any;
  frameId?: number;
  lastPopupUpdate?: number;
}

@Component({
  selector: 'app-delivery-animation',
  template: `<!-- Delivery animations are managed imperatively on the Leaflet map -->`,
  changeDetection: ChangeDetectionStrategy.Default,
})
export class DeliveryAnimationComponent {
  deliveries = input.required<ActiveDelivery[]>();

  private readonly animations = new Map<string, AnimationState>();
  private map: any = null;
  private leaflet: any = null;
  private readonly isBrowser: boolean;

  constructor(
    private ngZone: NgZone,
    private transloco: TranslocoService,
    @Inject(PLATFORM_ID) platformId: Object,
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    inject(DestroyRef).onDestroy(() => this.cleanup());
  }

  init(map: any, leaflet: any): void {
    this.map = map;
    this.leaflet = leaflet;
    this.renderDeliveries(this.deliveries());
  }

  constructor_effect = effect(() => {
    const deliveries = this.deliveries();
    if (this.map && this.leaflet) this.renderDeliveries(deliveries);
  });

  private renderDeliveries(deliveries: ActiveDelivery[]): void {
    if (!this.map || !this.leaflet || !this.isBrowser) return;

    const activeIds = new Set<string>();
    deliveries.forEach(delivery => {
      const routeId = delivery.routeId || `purchase-${delivery.compraId}`;
      if (!delivery.route?.routeCoordinates?.length) return;
      activeIds.add(routeId);
      if (!this.animations.has(routeId)) this.createAnimation(routeId, delivery);
    });

    [...this.animations.keys()].forEach(routeId => {
      if (!activeIds.has(routeId)) this.removeAnimation(routeId);
    });
  }

  private createAnimation(routeId: string, delivery: ActiveDelivery): void {
    const L = this.leaflet;
    const coordinates = delivery.route.routeCoordinates;
    const startIcon = L.divIcon({
      html: '<div style="font-size:20px;text-align:center">🏠</div>',
      className: '',
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });
    const startMarker = L.marker(delivery.startPoint ?? coordinates[0], { icon: startIcon }).addTo(this.map);
    const traveledLine = L.polyline([coordinates[0]], { color: '#3b82f6', weight: 4, opacity: 0.85 }).addTo(this.map);
    const remainingLine = L.polyline(coordinates, { color: '#6b7280', weight: 3, opacity: 0.75, dashArray: '6 8' }).addTo(this.map);
    const truckMarker = L.marker(coordinates[0], { icon: createDeliveryIcon(L) }).addTo(this.map);
    const state: AnimationState = { startMarker, truckMarker, traveledLine, remainingLine };
    this.animations.set(routeId, state);
    this.animate(routeId, delivery);
  }

  private animate(routeId: string, delivery: ActiveDelivery): void {
    if (!this.isBrowser) return;

    this.ngZone.runOutsideAngular(() => {
      const animate = (now: number) => {
        const state = this.animations.get(routeId);
        if (!state) return;

        const coordinates = delivery.route.routeCoordinates;
        const durationMs = this.durationMs(delivery.route);
        const startedAt = delivery.startedAt ? Date.parse(delivery.startedAt) : Number.NaN;
        const elapsed = Number.isFinite(startedAt) ? Date.now() - startedAt : now % durationMs;
        const progress = Math.min(Math.max(elapsed / durationMs, 0), 1);
        const position = this.positionAtProgress(coordinates, progress);
        const traveled = this.pathUntilProgress(coordinates, progress);

        state.truckMarker.setLatLng(position);
        state.traveledLine.setLatLngs(traveled);
        state.remainingLine.setLatLngs([position, ...coordinates.slice(this.progressIndex(coordinates, progress) + 1)]);

        if (!state.lastPopupUpdate || now - state.lastPopupUpdate >= 500) {
          state.lastPopupUpdate = now;
          state.truckMarker.setPopupContent(this.popupContent(delivery, progress));
        }

        if (progress >= 1) {
          state.truckMarker.setLatLng(coordinates[coordinates.length - 1]);
          return;
        }
        state.frameId = requestAnimationFrame(animate);
      };

      this.animations.get(routeId)!.truckMarker.bindPopup(this.popupContent(delivery, 0));
      this.animations.get(routeId)!.frameId = requestAnimationFrame(animate);
    });
  }

  private durationMs(route: CalculatedRoute): number {
    return (route.duration && route.duration > 0 ? route.duration : 45) * 1000;
  }

  private progressIndex(coordinates: [number, number][], progress: number): number {
    return Math.min(coordinates.length - 1, Math.floor(progress * (coordinates.length - 1)));
  }

  private positionAtProgress(coordinates: [number, number][], progress: number): [number, number] {
    const index = this.progressIndex(coordinates, progress);
    const nextIndex = Math.min(index + 1, coordinates.length - 1);
    const segmentProgress = (progress * (coordinates.length - 1)) - index;
    const [lat, lng] = coordinates[index];
    const [nextLat, nextLng] = coordinates[nextIndex];
    return [lat + (nextLat - lat) * segmentProgress, lng + (nextLng - lng) * segmentProgress];
  }

  private pathUntilProgress(coordinates: [number, number][], progress: number): [number, number][] {
    const index = this.progressIndex(coordinates, progress);
    return [...coordinates.slice(0, index), this.positionAtProgress(coordinates, progress)];
  }

  private popupContent(delivery: ActiveDelivery, progress: number): string {
    const t = this.transloco.translate.bind(this.transloco);
    const etaMinutes = Math.max(0, Math.round(((1 - progress) * delivery.route.duration) / 60));
    return `
      <div style="text-align:center;min-width:170px">
        <strong>🚚 ${t('browse.map.deliveryProgress')}</strong><br>
        ${t('browse.map.order')}: #${delivery.compraId || 'N/A'}<br>
        ${t('browse.map.progress')}: ${Math.round(progress * 100)}%<br>
        ${t('browse.map.distance')}: ${(delivery.route.distance / 1000).toFixed(1)} km<br>
        ${t('browse.map.estimatedTime')}: ${etaMinutes} min
      </div>
    `;
  }

  private removeAnimation(routeId: string): void {
    const state = this.animations.get(routeId);
    if (!state) return;
    if (state.frameId) cancelAnimationFrame(state.frameId);
    state.startMarker.remove();
    state.truckMarker.remove();
    state.traveledLine.remove();
    state.remainingLine.remove();
    this.animations.delete(routeId);
  }

  private cleanup(): void {
    [...this.animations.keys()].forEach(routeId => this.removeAnimation(routeId));
  }
}
