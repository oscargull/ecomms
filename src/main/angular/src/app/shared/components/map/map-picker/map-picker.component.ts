import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import type { Map as MapLibreMap, Marker } from 'maplibre-gl';
import { TranslocoModule } from '@jsverse/transloco';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { MapComponent } from '../maplibre/map.component';
import { ZAMORA_CENTER } from '../../../../features/map/services/business-marker.service';
import { CustomerLocation } from '../../../../core/services/api/customer-api.service';
import { PoiDetectionService } from '../../../../features/map/services/poi-detection.service';

export interface SelectedLocation extends CustomerLocation {
  lat: number;
  lng: number;
  name?: string;
}

@Component({
  selector: 'app-map-picker',
  imports: [TranslocoModule, HlmDialogImports, HlmButtonImports, MapComponent],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <hlm-dialog [state]="open() ? 'open' : 'closed'" (closed)="closePicker()">
        <hlm-dialog-content *hlmDialogPortal="let ctx" class="sm:max-w-[32rem]">
          <hlm-dialog-header>
            <h3 hlmDialogTitle>{{ t('mapPicker.title') }}</h3>
          </hlm-dialog-header>
          <div
            class="h-72 w-full min-w-72 overflow-hidden rounded-lg border border-border sm:w-[32rem]"
          >
            <app-map
              [center]="startCenter()"
              [zoom]="16"
              (mapClick)="selectPoint($event.lat, $event.lng)"
            />
          </div>
          @if (candidate(); as location) {
            <p class="mt-3 line-clamp-2 text-sm text-muted-foreground">
              {{
                location.fullAddress ||
                  location.name ||
                  location.lat.toFixed(5) + ', ' + location.lng.toFixed(5)
              }}
            </p>
          } @else {
            <p class="mt-3 text-sm text-muted-foreground">{{ t('mapPicker.hint') }}</p>
          }
          <hlm-dialog-footer>
            <button hlmBtn variant="outline" (click)="closePicker()">
              {{ t('common.cancel') }}
            </button>
            <button hlmBtn [disabled]="!candidate()" (click)="confirm()">
              {{ t('mapPicker.confirm') }}
            </button>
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
  protected readonly startCenter = computed<[number, number]>(() => {
    const initial = this.initialLocation();
    return initial?.latitude != null && initial?.longitude != null
      ? [initial.latitude, initial.longitude]
      : ZAMORA_CENTER;
  });
  private readonly mapComponent = viewChild(MapComponent);
  private readonly poiDetection = inject(PoiDetectionService);
  private marker: Marker | null = null;
  private markerMap: MapLibreMap | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.marker?.remove());
    // Preselect the initial location once the map has loaded.
    effect(() => {
      const initial = this.initialLocation();
      if (
        this.mapComponent()?.map() &&
        initial?.latitude != null &&
        initial?.longitude != null &&
        !this.candidate()
      ) {
        this.selectPoint(initial.latitude, initial.longitude);
      }
    });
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

  protected selectPoint(lat: number, lng: number): void {
    const previous = this.candidate();
    this.candidate.set({ ...previous, lat, lng });
    const host = this.mapComponent();
    const map = host?.map();
    if (map && host?.lib) {
      // the dialog destroys its map on close, so the marker belongs to one map instance
      if (this.markerMap !== map) {
        this.marker = new host.lib.Marker({ color: '#2563eb' }).setLngLat([lng, lat]).addTo(map);
        this.markerMap = map;
      }
      this.marker!.setLngLat([lng, lat]);
    }
    this.poiDetection.reverseGeocode(lat, lng).subscribe((address) => {
      const current = this.candidate();
      if (address && current?.lat === lat && current?.lng === lng) {
        this.candidate.set({ lat, lng, ...address });
      }
    });
  }
}
