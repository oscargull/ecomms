import {
  Component,
  input,
  effect,
  OnDestroy,
  NgZone,
  Inject,
  PLATFORM_ID,
  ChangeDetectionStrategy,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CalculatedRoute } from '../../../../features/map/services/routing.service';
import { createDeliveryIcon } from '../../../../features/map/services/business-marker.service';

export interface ActiveDelivery {
  routeId: string;
  compraId?: number;
  route: CalculatedRoute;
  startPoint: [number, number];
}

@Component({
  selector: 'app-delivery-animation',
  template: `<!-- Delivery animations are managed imperatively on the Leaflet map -->`,
  changeDetection: ChangeDetectionStrategy.Default,
})
export class DeliveryAnimationComponent implements OnDestroy {
  deliveries = input.required<ActiveDelivery[]>();

  private map: any = null;
  private L: any = null;
  private animationFrames: number[] = [];
  private markerLayers: any[] = [];
  private isBrowser: boolean;

  constructor(
    private ngZone: NgZone,
    @Inject(PLATFORM_ID) platformId: Object,
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  /** Called by parent after map is ready */
  init(map: any, L: any): void {
    this.map = map;
    this.L = L;
    this.renderDeliveries(this.deliveries());
  }

  constructor_effect = effect(() => {
    const deliveries = this.deliveries();
    if (this.map && this.L) {
      this.renderDeliveries(deliveries);
    }
  });

  private renderDeliveries(deliveries: ActiveDelivery[]): void {
    if (!this.map || !this.L || !this.isBrowser) return;

    // Clear existing
    this.cleanup();

    const L = this.L;

    deliveries.forEach(delivery => {
      const { route, startPoint, compraId } = delivery;
      if (!route?.routeCoordinates?.length) return;

      // Route polyline
      const polyline = L.polyline(route.routeCoordinates, {
        color: '#007bff',
        weight: 4,
        opacity: 0.7,
      }).addTo(this.map);

      // Start point marker
      const startIcon = L.divIcon({
        html: '<div style="font-size:20px;text-align:center">🏠</div>',
        className: '',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      const startMarker = L.marker(startPoint, { icon: startIcon })
        .addTo(this.map)
        .bindPopup(`<div style="text-align:center"><strong>🏠 Starting point</strong><br>Order #${compraId || 'N/A'}</div>`);

      // Delivery truck marker (animated)
      const truckIcon = createDeliveryIcon(L);
      const truckMarker = L.marker(route.routeCoordinates[0], { icon: truckIcon })
        .addTo(this.map)
        .bindPopup(`<div style="text-align:center"><strong>🚚 In transit</strong></div>`);

      this.markerLayers.push(polyline, startMarker, truckMarker);

      // Animate truck along route
      this.animateDelivery(truckMarker, route);
    });
  }

  private animateDelivery(marker: any, route: CalculatedRoute): void {
    if (!this.isBrowser) return;

    const coordinates = route.routeCoordinates;
    const totalPoints = coordinates.length;
    const totalDurationMs = (route.duration && route.duration > 0 ? route.duration : 45) * 1000;

    let startTime: number | null = null;

    const animate = (now: number) => {
      if (!startTime) startTime = now;

      const elapsed = now - startTime;
      const t = Math.min(elapsed / totalDurationMs, 1);

      const index = Math.min(totalPoints - 1, Math.floor(t * (totalPoints - 1)));
      marker.setLatLng(coordinates[index]);

      if (t < 1) {
        const frameId = requestAnimationFrame(animate);
        this.animationFrames.push(frameId);
      } else {
        marker.setLatLng(coordinates[totalPoints - 1]);
      }
    };

    const frameId = requestAnimationFrame(animate);
    this.animationFrames.push(frameId);
  }

  private cleanup(): void {
    this.animationFrames.forEach(id => cancelAnimationFrame(id));
    this.animationFrames = [];
    this.markerLayers.forEach(layer => layer.remove());
    this.markerLayers = [];
  }

  ngOnDestroy(): void {
    this.cleanup();
  }
}
