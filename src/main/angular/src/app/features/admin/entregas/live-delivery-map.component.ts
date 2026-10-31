import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Inject,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoService } from '@jsverse/transloco';
import { LeafletMapComponent } from '../../../shared/components/map/leaflet-map/leaflet-map.component';
import { BusinessMarkersComponent } from '../../../shared/components/map/leaflet-map/business-markers.component';
import {
  ActiveDelivery,
  DeliveryAnimationComponent,
} from '../../../shared/components/map/leaflet-map/delivery-animation.component';
import { Business, BusinessApiService } from '../../../core/services/api/business-api.service';
import { DeliveryStreamService } from '../../../core/websocket/delivery.ws.service';
import { DeliveryRoute } from '../../../core/services/api/delivery-api.service';

type StatusFilter = 'ALL' | 'EN_CAMINO' | 'RETRASADA';

interface Row extends ActiveDelivery {
  progress: number;
  etaSeconds: number;
  delayed: boolean;
  stores: number;
}

@Component({
  selector: 'app-live-delivery-map',
  imports: [TranslocoModule, LeafletMapComponent, BusinessMarkersComponent, DeliveryAnimationComponent],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <div class="grid h-[calc(100vh-8rem)] gap-4 lg:grid-cols-[22rem_1fr]">
        <aside class="flex min-h-0 flex-col gap-3 overflow-y-auto pr-1">
          <div class="grid grid-cols-3 gap-2">
            @for (stat of stats(); track stat.label) {
              <div class="rounded-lg border border-border bg-card p-3 text-center">
                <span class="block text-xl font-semibold text-primary">{{ stat.value }}</span>
                <span class="text-xs text-muted-foreground">{{ stat.label }}</span>
              </div>
            }
          </div>
          <div class="flex flex-wrap gap-2">
            @for (filter of filters; track filter) {
              <button
                type="button"
                (click)="filterStatus.set(filter)"
                class="rounded-md border border-border px-3 py-1 text-sm"
                [class.bg-primary]="filterStatus() === filter"
                [class.text-primary-foreground]="filterStatus() === filter"
              >
                {{ 'delivery.filter.' + filter | transloco }}
              </button>
            }
          </div>
          <div class="space-y-2">
            @for (row of filteredRows(); track row.routeId) {
              <button
                type="button"
                (click)="selectedId.set(row.routeId)"
                class="block w-full rounded-lg border border-border bg-card p-3 text-left"
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="font-medium text-foreground">#{{ row.compraId }}</span>
                  <span class="text-xs" [class.text-red-500]="row.delayed" [class.text-primary]="!row.delayed">
                    {{ row.delayed ? t('delivery.filter.RETRASADA') : t('delivery.filter.EN_CAMINO') }}
                  </span>
                </div>
                <div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div class="h-full bg-primary" [style.width.%]="row.progress * 100"></div>
                </div>
                <p class="mt-1 text-xs text-muted-foreground">{{ t('delivery.stats.eta') }}: {{ formatSeconds(row.etaSeconds) }}</p>
              </button>
            } @empty {
              <p class="text-sm text-muted-foreground">{{ t('delivery.empty') }}</p>
            }
          </div>
        </aside>

        <main class="relative min-h-0 overflow-hidden rounded-lg border border-border">
          <app-leaflet-map (mapReady)="onMapReady()">
            @if (runtime(); as runtime) {
              <app-business-markers #markers [businesses]="businesses()" />
              <app-delivery-animation #deliveries [deliveries]="rows()" />
            }
          </app-leaflet-map>
        </main>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LiveDeliveryMapComponent {
  protected readonly filters: StatusFilter[] = ['ALL', 'EN_CAMINO', 'RETRASADA'];
  protected readonly filterStatus = signal<StatusFilter>('ALL');
  protected readonly businesses = signal<Business[]>([]);
  protected readonly deliveries = signal<DeliveryRoute[]>([]);
  protected readonly now = signal(Date.now());
  protected readonly selectedId = signal<string | null>(null);
  protected readonly runtime = signal<{ map: any; leaflet: any } | null>(null);

  private readonly mapComponent = viewChild(LeafletMapComponent);
  private readonly markers = viewChild(BusinessMarkersComponent);
  private readonly animation = viewChild(DeliveryAnimationComponent);
  private readonly stream = inject(DeliveryStreamService);
  private readonly transloco = inject(TranslocoService);
  private readonly businessApi = inject(BusinessApiService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
    if (!this.isBrowser) return;

    this.stream.connect();
    this.destroyRef.onDestroy(() => this.stream.release());
    this.businessApi.getAll().subscribe(data => this.businesses.set(data || []));
    const interval = setInterval(() => this.now.set(Date.now()), 1000);
    this.destroyRef.onDestroy(() => clearInterval(interval));

    effect(() => this.deliveries.set(this.stream.deliveries()), { allowSignalWrites: true });
  }

  protected rows = computed<Row[]>(() => this.deliveries().map(delivery => this.toRow(delivery)).filter((row): row is Row => !!row));

  protected filteredRows = computed(() => {
    const filter = this.filterStatus();
    if (filter === 'ALL') return this.rows();
    return this.rows().filter(row => (filter === 'RETRASADA' ? row.delayed : !row.delayed));
  });

  protected stats = computed(() => {
    const rows = this.rows();
    const active = rows.filter(row => !row.delayed).length;
    const avgEta = rows.length ? rows.reduce((sum, row) => sum + row.etaSeconds, 0) / rows.length : 0;
    const avgProgress = rows.length ? rows.reduce((sum, row) => sum + row.progress, 0) / rows.length : 0;
    const stores = new Set(
      this.deliveries().flatMap(delivery =>
        (delivery.route?.waypoints || []).filter(waypoint => waypoint.businessId).map(waypoint => waypoint.businessId),
      ),
    ).size;
    return [
      { label: this.t('delivery.stats.active'), value: active },
      { label: this.t('delivery.stats.avgEta'), value: this.formatSeconds(avgEta) },
      { label: this.t('delivery.stats.avgProgress'), value: `${Math.round(avgProgress * 100)}%` },
      { label: this.t('delivery.stats.stores'), value: stores },
    ];
  });

  protected onMapReady(): void {
    const component = this.mapComponent();
    if (!component) return;
    const map = component.getMap();
    const leaflet = component.getLeaflet();
    if (!map || !leaflet) return;
    this.runtime.set({ map, leaflet });
    this.markers()?.init(map, leaflet);
    this.animation()?.init(map, leaflet);
  }

  protected formatSeconds(seconds: number): string {
    const total = Math.max(0, Math.round(seconds));
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
  }

  private t(key: string): string {
    return this.transloco.translate(key);
  }

  private toRow(delivery: DeliveryRoute): Row | null {
    const geometry = delivery.route?.metrics?.routeGeometry || [];
    const duration = delivery.route?.metrics?.simulatedDurationSeconds || delivery.route?.metrics?.totalDurationSeconds || 45;
    const startTime = Date.parse(delivery.startTime);
    if (!geometry.length || !Number.isFinite(startTime)) return null;
    const elapsedSeconds = (this.now() - startTime) / 1000;
    const progress = Math.min(Math.max(elapsedSeconds / duration, 0), 1);
    const route = {
      from: geometry[0],
      to: geometry[geometry.length - 1],
      routeCoordinates: geometry,
      distance: delivery.route?.metrics?.totalDistanceMeters || 0,
      duration,
    };
    const startPoint = geometry[0];
    return {
      routeId: delivery.deliveryId,
      compraId: delivery.purchaseId,
      route,
      startPoint,
      startedAt: delivery.startTime,
      progress,
      etaSeconds: (1 - progress) * duration,
      delayed: progress >= 1 && delivery.status === 'ACTIVE',
      stores: new Set((delivery.route?.waypoints || []).map(waypoint => waypoint.type)).size,
    };
  }
}
