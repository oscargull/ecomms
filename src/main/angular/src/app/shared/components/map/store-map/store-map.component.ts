import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Business, BusinessApiService } from '../../../../core/services/api/business-api.service';
import { DeliveryRoute } from '../../../../core/services/api/delivery-api.service';
import { DeliveryStreamService } from '../../../../core/websocket/delivery.ws.service';
import { CalculatedRoute, RoutingService } from '../../../../features/map/services/routing.service';
import { PoiResult } from '../../../../features/map/services/poi-detection.service';
import { MapComponent } from '../maplibre/map.component';
import { BusinessMarkersComponent } from '../maplibre/business-markers.component';
import { PoiDetectorDirective } from '../maplibre/poi-detector.directive';
import { ActiveDelivery, DeliveryLayerComponent } from '../maplibre/delivery-layer.component';
import { MapControlsComponent } from '../maplibre/map-controls.component';
import { PoiDetailsComponent } from '../poi-details/poi-details.component';
import { StoreDetailModalComponent } from '../../modals/store-detail-modal/store-detail-modal.component';
import { ChatToggleComponent } from '../../chat/chat-toggle/chat-toggle.component';

@Component({
  selector: 'app-store-map',
  imports: [
    MapComponent,
    BusinessMarkersComponent,
    PoiDetectorDirective,
    DeliveryLayerComponent,
    MapControlsComponent,
    PoiDetailsComponent,
    StoreDetailModalComponent,
    ChatToggleComponent,
  ],
  template: /*html*/ `
    <div class="relative h-full w-full overflow-hidden">
      <app-map [pitch]="pitch()">
        <app-business-markers
          [businesses]="businesses()"
          (storeSelected)="storeSelected.set($event)"
        />
        @if (showDeliveries()) {
          <app-delivery-layer [deliveries]="activeDeliveries()" />
        }
        @if (enablePoiDetection()) {
          <div
            appPoiDetector
            (poiDetected)="onPoiDetected($event)"
            (poiDismissed)="selectedPoi.set(null)"
          ></div>
        }
      </app-map>

      @if (selectedPoi(); as poi) {
        <div class="absolute left-1/2 top-4 z-20 -translate-x-1/2">
          <app-poi-details [poi]="poi" />
        </div>
      }

      @if (showDeliveryControls()) {
        <app-map-controls
          [deliveryCount]="activeDeliveries().length"
          [testing]="testingDelivery()"
          (testDelivery)="testDeliveryAnimation()"
        />
      }

      @if (showChat()) {
        <app-chat-toggle />
      }

      @if (storeSelected(); as selected) {
        <app-store-detail-modal [store]="selected" (close)="storeSelected.set(null)" />
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StoreMapComponent {
  readonly showDeliveries = model(false);
  readonly showDeliveryControls = input(false);
  readonly showChat = input(true);
  readonly enablePoiDetection = input(true);
  readonly pitch = input(0);
  readonly storeSelected = model<Business | null>(null);
  readonly poiDetected = output<PoiResult>();
  readonly businessesChanged = output<Business[]>();

  protected readonly businesses = signal<Business[]>([]);
  protected readonly testDeliveries = signal<ActiveDelivery[]>([]);
  protected readonly selectedPoi = signal<PoiResult | null>(null);
  protected readonly testingDelivery = signal(false);

  private readonly businessApi = inject(BusinessApiService);
  private readonly deliveryStream = inject(DeliveryStreamService);
  private readonly routingService = inject(RoutingService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly activeDeliveries = computed(() => [
    ...this.deliveryStream
      .deliveries()
      .map(toActiveDelivery)
      .filter((d): d is ActiveDelivery => d !== null),
    ...this.testDeliveries(),
  ]);

  constructor() {
    if (!this.isBrowser) return;
    this.loadBusinesses();

    let connected = false;
    effect(() => {
      if (!this.showDeliveries() || connected) return;
      connected = true;
      untracked(() => this.deliveryStream.connect());
    });
    inject(DestroyRef).onDestroy(() => {
      if (connected) this.deliveryStream.release();
    });
  }

  protected onPoiDetected(poi: PoiResult): void {
    this.selectedPoi.set(poi);
    this.poiDetected.emit(poi);
  }

  protected testDeliveryAnimation(): void {
    if (this.testingDelivery()) return;
    this.testingDelivery.set(true);
    const first = this.businesses()[0];
    const from: [number, number] = first
      ? [
          Number(first.latitude ?? first.location?.latitude),
          Number(first.longitude ?? first.location?.longitude),
        ]
      : [41.506, -5.74];
    const to: [number, number] = [41.51, -5.745];

    this.routingService.calculateRoute(from, to).subscribe((route) => {
      if (route) this.addTestDelivery(route, from);
      this.testingDelivery.set(false);
    });
  }

  private addTestDelivery(route: CalculatedRoute, from: [number, number]): void {
    const delivery: ActiveDelivery = {
      routeId: `test-${Date.now()}`,
      compraId: 999,
      route,
      startPoint: from,
      startedAt: new Date().toISOString(),
    };
    this.testDeliveries.update((items) => [...items, delivery]);
    setTimeout(() => {
      this.testDeliveries.update((items) =>
        items.filter((item) => item.routeId !== delivery.routeId),
      );
    }, 30000);
  }

  private loadBusinesses(): void {
    this.businessApi.getAll().subscribe((data) => {
      const withLocation = (data || []).filter((business) => {
        const lat = Number(business.latitude ?? business.location?.latitude);
        const lng = Number(business.longitude ?? business.location?.longitude);
        return Number.isFinite(lat) && Number.isFinite(lng);
      });
      this.businesses.set(withLocation);
      this.businessesChanged.emit(withLocation);
    });
  }
}

/** Backend delivery (route geometry is [lat, lng]) → what the map layer animates. */
export function toActiveDelivery(delivery: DeliveryRoute): ActiveDelivery | null {
  const metrics = delivery.route?.metrics;
  const geometry = metrics?.routeGeometry || [];
  if (!metrics || !geometry.length) return null;
  const waypoints = delivery.route.waypoints || [];
  const store = waypoints.find((point) => point.type === 'store');
  const destination = waypoints.find((point) => point.type === 'destination') || waypoints.at(-1);
  const from: [number, number] = store ? [store.lat, store.lon] : geometry[0];
  const to: [number, number] = destination
    ? [destination.lat, destination.lon]
    : geometry[geometry.length - 1];
  return {
    routeId: delivery.deliveryId,
    compraId: delivery.purchaseId,
    route: {
      from,
      to,
      routeCoordinates: geometry,
      distance: metrics.totalDistanceMeters || 0,
      duration: metrics.simulatedDurationSeconds || metrics.totalDurationSeconds || 0,
    },
    startPoint: from,
    startedAt: delivery.startTime,
  };
}
