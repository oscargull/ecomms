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
  model,
  output,
  signal,
  viewChild,
  computed,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  Business,
  BusinessApiService,
} from '../../../../core/services/api/business-api.service';
import {
  DeliveryApiService,
  DeliveryRoute,
} from '../../../../core/services/api/delivery-api.service';
import { AuthService } from '../../../../core/services/state/auth.service';
import { DeliveryStreamService } from '../../../../core/websocket/delivery.ws.service';
import { CalculatedRoute, RoutingService } from '../../../../features/map/services/routing.service';
import { PoiResult } from '../../../../features/map/services/poi-detection.service';
import { LeafletMapComponent } from '../leaflet-map/leaflet-map.component';
import { BusinessMarkersComponent } from '../leaflet-map/business-markers.component';
import { PoiDetectorDirective } from '../leaflet-map/poi-detector.directive';
import {
  ActiveDelivery,
  DeliveryAnimationComponent,
} from '../leaflet-map/delivery-animation.component';
import { MapControlsComponent } from '../leaflet-map/map-controls.component';
import { PoiDetailsComponent } from '../poi-details/poi-details.component';
import { StoreDetailModalComponent } from '../../modals/store-detail-modal/store-detail-modal.component';
import { ChatToggleComponent } from '../../chat/chat-toggle/chat-toggle.component';

interface LeafletRuntime {
  map: any;
  leaflet: any;
}

@Component({
  selector: 'app-store-map',
  imports: [
    LeafletMapComponent,
    BusinessMarkersComponent,
    PoiDetectorDirective,
    DeliveryAnimationComponent,
    MapControlsComponent,
    PoiDetailsComponent,
    StoreDetailModalComponent,
    ChatToggleComponent,
  ],
  template: /*html*/ `
    <div class="relative h-full w-full overflow-hidden">
      <app-leaflet-map (mapReady)="onMapReady($event)">
        @if (runtime(); as runtimeValue) {
          <app-business-markers
            #markers
            [businesses]="businesses()"
            (storeSelected)="onStoreSelected($event)"
          />
          @if (showDeliveries()) {
            <app-delivery-animation #deliveries [deliveries]="activeDeliveries()" />
          }
          @if (enablePoiDetection()) {
            <div appPoiDetector #poiDetector (poiDetected)="onPoiDetected($event)" (poiDismissed)="selectedPoi.set(null)"></div>
          }
        }
      </app-leaflet-map>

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
  readonly storeSelected = model<Business | null>(null);
  readonly poiDetected = output<PoiResult>();
  readonly businessesChanged = output<Business[]>();

  protected readonly businesses = signal<Business[]>([]);
  protected readonly streamDeliveries = signal<ActiveDelivery[]>([]);
  protected readonly testDeliveries = signal<ActiveDelivery[]>([]);
  protected readonly activeDeliveries = computed(() => [...this.streamDeliveries(), ...this.testDeliveries()]);
  protected readonly selectedPoi = signal<PoiResult | null>(null);
  protected readonly runtime = signal<LeafletRuntime | null>(null);
  protected readonly testingDelivery = signal(false);

  private readonly markers = viewChild(BusinessMarkersComponent);
  private readonly poiDetector = viewChild(PoiDetectorDirective);
  private readonly deliveries = viewChild(DeliveryAnimationComponent);
  private readonly map = viewChild.required(LeafletMapComponent);
  private readonly businessApi = inject(BusinessApiService);
  private readonly deliveryApi = inject(DeliveryApiService);
  private readonly auth = inject(AuthService);
  private readonly deliveryStream = inject(DeliveryStreamService);
  private readonly routingService = inject(RoutingService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly ngZone = inject(NgZone);
  private readonly isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.destroyRef.onDestroy(() => this.deliveryStream.release());

    effect(() => {
      if (!this.isBrowser || !this.showDeliveries()) return;
      this.deliveryStream.connect();
      this.loadActiveDeliveries();
    }, { allowSignalWrites: true });

    effect(() => {
      const deliveries = this.deliveryStream.deliveries();
      this.streamDeliveries.set(deliveries.map(delivery => this.convertDeliveryToActive(delivery)).filter(Boolean) as ActiveDelivery[]);
    }, { allowSignalWrites: true });

    // Wire child components (markers, POI detector, deliveries) once the map
    // is ready. Must live in the constructor: effect() requires an injection
    // context, and it re-runs when the @if (runtime()) children materialize.
    effect(() => {
      const rt = this.runtime();
      if (!rt) return;
      this.markers()?.init(rt.map, rt.leaflet);
      this.poiDetector()?.init(rt.map);
      if (this.showDeliveries()) {
        this.deliveries()?.init(rt.map, rt.leaflet);
      }
    }, { allowSignalWrites: true });
  }

  protected ngOnInit(): void {
    if (this.isBrowser) this.loadBusinesses();
  }

  protected onMapReady(map: any): void {
    const leaflet = this.map().getLeaflet();
    if (!map || !leaflet) return;
    // mapReady is emitted outside the Angular zone (Leaflet callback); re-enter
    // the zone so signal-driven CD and the constructor effect above pick this up.
    this.ngZone.run(() => this.runtime.set({ map, leaflet }));
  }

  protected onStoreSelected(business: Business): void {
    this.storeSelected.set(business);
  }

  protected onPoiDetected(poi: PoiResult): void {
    this.selectedPoi.set(poi);
    this.poiDetected.emit(poi);
  }

  protected testDeliveryAnimation(): void {
    if (this.testingDelivery() || !this.isBrowser) return;
    this.testingDelivery.set(true);
    const firstBusiness = this.businesses()[0];
    let from: [number, number] = [41.506, -5.74];
    if (firstBusiness) {
      const lat = firstBusiness.latitude ?? firstBusiness.location?.latitude;
      const lng = firstBusiness.longitude ?? firstBusiness.location?.longitude;
      if (lat != null && lng != null) from = [Number(lat), Number(lng)];
    }
    const to: [number, number] = [41.51, -5.745];

    this.routingService.calculateRoute(from, to).subscribe(route => {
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
    };
    this.testDeliveries.update(items => [...items, delivery]);
    setTimeout(() => {
      this.testDeliveries.update(items => items.filter(item => item.routeId !== delivery.routeId));
    }, 30000);
  }

  private loadBusinesses(): void {
    this.businessApi.getAll().subscribe(data => {
      const withLocation = (data || []).filter(business => {
        const lat = business.latitude ?? business.location?.latitude;
        const lng = business.longitude ?? business.location?.longitude;
        return lat != null && lng != null && !Number.isNaN(Number(lat)) && !Number.isNaN(Number(lng));
      });
      this.businesses.set(withLocation);
      this.businessesChanged.emit(withLocation);
    });
  }

  private loadActiveDeliveries(): void {
    if (!this.auth.isAuthenticated()) return;
    this.deliveryApi.getActiveDeliveries().subscribe(deliveries => {
      const converted = deliveries
        .filter(delivery => delivery.status === 'ACTIVE' && delivery.route)
        .map(delivery => this.convertDeliveryToActive(delivery))
        .filter(Boolean) as ActiveDelivery[];
      this.streamDeliveries.set(converted);
    });
  }

  private convertDeliveryToActive(delivery: DeliveryRoute): ActiveDelivery | null {
    const route = delivery.route;
    if (!route?.metrics) return null;
    const geometry = route.metrics.routeGeometry || [];
    const waypoints = route.waypoints || [];
    const storeWaypoint = waypoints.find(point => point.type === 'store');
    const destination = waypoints.find(point => point.type === 'destination') || waypoints.at(-1);
    const from: [number, number] | null = storeWaypoint
      ? [storeWaypoint.lat, storeWaypoint.lon]
      : geometry[0] ?? null;
    const to: [number, number] | null = destination
      ? [destination.lat, destination.lon]
      : geometry.at(-1) ?? null;
    if (!from || !to || geometry.length === 0) return null;

    return {
      routeId: delivery.deliveryId,
      compraId: delivery.purchaseId,
      route: {
        from,
        to,
        routeCoordinates: geometry,
        distance: route.metrics.totalDistanceMeters || 0,
        duration: route.metrics.simulatedDurationSeconds || route.metrics.totalDurationSeconds || 0,
      },
      startPoint: from,
      startedAt: delivery.startTime,
    };
  }
}
