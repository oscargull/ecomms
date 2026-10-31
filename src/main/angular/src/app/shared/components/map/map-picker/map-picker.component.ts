import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { LeafletMapComponent } from '../leaflet-map/leaflet-map.component';
import { CustomerLocation } from '../../../../core/services/api/customer-api.service';
import { PoiDetectionService } from '../../../../features/map/services/poi-detection.service';

export interface SelectedLocation extends CustomerLocation {
  lat: number;
  lng: number;
  name?: string;
}

@Component({
  selector: 'app-map-picker',
  imports: [TranslocoModule, HlmDialogImports, HlmButtonImports, LeafletMapComponent],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <hlm-dialog [state]="open() ? 'open' : 'closed'" (closed)="closePicker()">
        <hlm-dialog-content *hlmDialogPortal="let ctx" class="sm:max-w-[32rem]">
          <hlm-dialog-header>
            <h3 hlmDialogTitle>{{ t('mapPicker.title') }}</h3>
          </hlm-dialog-header>
          <div class="h-72 w-full min-w-72 overflow-hidden rounded-lg border border-border sm:w-[32rem]">
            <app-leaflet-map (mapReady)="onMapReady($event)" />
          </div>
          @if (candidate(); as location) {
            <p class="mt-3 line-clamp-2 text-sm text-muted-foreground">
              {{ location.fullAddress || location.name || location.lat.toFixed(5) + ', ' + location.lng.toFixed(5) }}
            </p>
          } @else {
            <p class="mt-3 text-sm text-muted-foreground">{{ t('mapPicker.hint') }}</p>
          }
          <hlm-dialog-footer>
            <button hlmBtn variant="outline" (click)="closePicker()">{{ t('common.cancel') }}</button>
            <button hlmBtn [disabled]="!candidate()" (click)="confirm()">{{ t('mapPicker.confirm') }}</button>
          </hlm-dialog-footer>
        </hlm-dialog-content>
      </hlm-dialog>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapPickerComponent {
  readonly open = model(false);
  readonly initialLocation = input<{ latitude?: number; longitude?: number } | null>(null);
  readonly locationSelected = output<SelectedLocation>();
  readonly closed = output<void>();

  protected readonly candidate = signal<SelectedLocation | null>(null);
  private readonly mapComponent = viewChild.required(LeafletMapComponent);
  private readonly destroyRef = inject(DestroyRef);
  private readonly poiDetection = inject(PoiDetectionService);
  private map: any = null;
  private leaflet: any = null;
  private marker: any = null;
  private clickHandler: any = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.clearMarker());
  }

  protected onMapReady(map: any): void {
    this.map = map;
    this.leaflet = this.mapComponent().getLeaflet();
    this.clickHandler = (event: any) => this.selectPoint(event.latlng.lat, event.latlng.lng);
    this.map.on('click', this.clickHandler);
    const initial = this.initialLocation();
    if (initial?.latitude != null && initial?.longitude != null) {
      this.selectPoint(initial.latitude, initial.longitude);
      this.map.setView([initial.latitude, initial.longitude], 16);
    }
  }

  protected closePicker(): void {
    this.open.set(false);
    this.closed.emit();
  }

  protected confirm(): void {
    const location = this.candidate();
    if (!location) return;
    this.locationSelected.emit(location);
    this.open.set(false);
  }

  private selectPoint(lat: number, lng: number): void {
    const previous = this.candidate();
    this.candidate.set({ ...previous, lat, lng });
    this.marker?.remove();
    this.marker = null;
    if (!this.map || !this.leaflet) return;
    this.marker = this.leaflet
      .circleMarker([lat, lng], { radius: 9, color: '#2563eb', fillColor: '#3b82f6', fillOpacity: 0.85 })
      .addTo(this.map);
    this.poiDetection.reverseGeocode(lat, lng).subscribe(address => {
      const current = this.candidate();
      if (address && current?.lat === lat && current?.lng === lng) {
        this.candidate.set({ lat, lng, ...address });
      }
    });
  }

  private clearMarker(): void {
    if (this.map && this.clickHandler) this.map.off('click', this.clickHandler);
    this.clickHandler = null;
    this.marker?.remove();
    this.marker = null;
  }
}
