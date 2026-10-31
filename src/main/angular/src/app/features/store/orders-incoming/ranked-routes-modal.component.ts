import { ChangeDetectionStrategy, Component, effect, inject, input, model, output, signal, viewChild } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { LeafletMapComponent } from '../../../shared/components/map/leaflet-map/leaflet-map.component';
import { DeliveryApiService, RankedRoute } from '../../../core/services/api/delivery-api.service';

const PALETTE = ['#ef4444', '#3b82f6', '#10b981'];

@Component({
  selector: 'app-ranked-routes-modal',
  imports: [TranslocoModule, HlmDialogImports, HlmButtonImports, LeafletMapComponent],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <hlm-dialog [state]="open() ? 'open' : 'closed'" (closed)="open.set(false)">
        <hlm-dialog-content *hlmDialogPortal="let ctx" class="sm:max-w-3xl">
          <hlm-dialog-header>
            <h3 hlmDialogTitle>{{ t('delivery.routes.title') }}</h3>
          </hlm-dialog-header>
          <div class="grid gap-4 lg:grid-cols-[1fr_20rem]">
            <div class="h-72 min-w-72 rounded-lg border border-border">
              <app-leaflet-map (mapReady)="onMapReady()" />
            </div>
            <div class="space-y-3">
              @for (route of routes(); track route.routeIndex) {
                <div class="rounded-lg border border-border p-3" [class.border-primary]="votes()[route.routeIndex] > 0">
                  <p class="font-medium text-foreground">{{ t('delivery.routes.route') }} #{{ route.routeIndex + 1 }}</p>
                  <p class="text-sm text-muted-foreground">
                    {{ t('delivery.routes.efficiency') }}: {{ route.efficiencyPercentage.toFixed(0) }}% ·
                    {{ route.durationMinutes.toFixed(0) }} min · {{ route.distanceKm.toFixed(1) }} km
                  </p>
                  <div class="mt-2 flex items-center justify-between">
                    <span class="text-sm text-muted-foreground">{{ t('delivery.routes.votes') }}: {{ votes()[route.routeIndex] || 0 }}</span>
                    <button hlmBtn variant="outline" size="sm" (click)="vote(route.routeIndex)">{{ t('delivery.routes.vote') }}</button>
                  </div>
                </div>
              }
            </div>
          </div>
          <hlm-dialog-footer>
            <button hlmBtn variant="outline" (click)="open.set(false)">{{ t('common.cancel') }}</button>
            <button hlmBtn (click)="confirm()" [disabled]="!routes().length">{{ t('delivery.routes.confirm') }}</button>
          </hlm-dialog-footer>
        </hlm-dialog-content>
      </hlm-dialog>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RankedRoutesModalComponent {
  readonly open = model(false);
  readonly purchaseId = input.required<number>();
  readonly confirmed = output<RankedRoute>();

  protected readonly routes = signal<RankedRoute[]>([]);
  protected readonly votes = signal<Record<number, number>>({});
  private readonly mapComponent = viewChild(LeafletMapComponent);
  private readonly deliveryApi = inject(DeliveryApiService);
  private polylines: any[] = [];

  constructor() {
    effect(() => {
      if (this.open() && this.purchaseId()) {
        this.deliveryApi.getRankedRoutes(this.purchaseId()).subscribe(response => {
          this.routes.set(response.rankedRoutes || []);
          this.votes.set({});
        });
      }
    });
    effect(() => this.drawRoutes());
  }

  protected vote(routeIndex: number): void {
    this.votes.update(current => ({ ...current, [routeIndex]: (current[routeIndex] || 0) + 1 }));
  }

  protected confirm(): void {
    const ranked = this.routes();
    if (!ranked.length) return;
    const winner = [...ranked].sort((a, b) => {
      const voteDelta = (this.votes()[b.routeIndex] || 0) - (this.votes()[a.routeIndex] || 0);
      return voteDelta || b.efficiencyScore - a.efficiencyScore;
    })[0];
    this.confirmed.emit(winner);
    this.open.set(false);
  }

  protected onMapReady(): void {
    this.drawRoutes();
  }

  private drawRoutes(): void {
    const component = this.mapComponent();
    if (!component) return;
    const map = component.getMap();
    const leaflet = component.getLeaflet();
    if (!map || !leaflet) return;
    this.polylines.forEach(line => line.remove());
    this.polylines = [];
    const routes = this.routes();
    const bounds: [number, number][] = [];
    routes.forEach(route => {
      const geometry = (route.geometry || []).map(([lng, lat]) => [lat, lng] as [number, number]);
      if (!geometry.length) return;
      this.polylines.push(leaflet.polyline(geometry, { color: PALETTE[route.routeIndex % PALETTE.length], weight: 4 }).addTo(map));
      bounds.push(...geometry);
    });
    if (bounds.length) map.fitBounds(leaflet.latLngBounds(bounds));
  }
}
