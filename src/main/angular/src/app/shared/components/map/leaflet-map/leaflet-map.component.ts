import {
  Component,
  AfterViewInit,
  OnDestroy,
  Inject,
  PLATFORM_ID,
  ChangeDetectionStrategy,
  input,
  output,
  signal,
  viewChild,
  ElementRef,
  NgZone,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ZAMORA_CENTER, ZAMORA_BOUNDS } from '../../../../features/map/services/business-marker.service';

@Component({
  selector: 'app-leaflet-map',
  changeDetection: ChangeDetectionStrategy.Default,
  template: /*html*/ `
    <div class="relative z-10 h-full w-full">
      <div #mapContainer class="h-full w-full"></div>
      <ng-content />
    </div>
  `,
})
export class LeafletMapComponent implements AfterViewInit, OnDestroy {
  center = input<[number, number]>(ZAMORA_CENTER);
  zoom = input(16);

  /** Emits the Leaflet map instance once ready */
  mapReady = output<any>();

  private mapContainer = viewChild.required<ElementRef<HTMLDivElement>>('mapContainer');

  private map: any = null;
  private L: any = null;
  private isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private ngZone: NgZone,
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;

    import('leaflet').then(L => {
      this.L = L;
      this.initMap(L);
    }).catch(err => {
      console.error('Error loading Leaflet:', err);
    });
  }

  private initMap(L: any): void {
    // Fix default icon paths
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });

    const el = this.mapContainer().nativeElement;
    // Ensure the container has an id for Leaflet
    if (!el.id) el.id = 'leaflet-map-' + Math.random().toString(36).slice(2, 9);

    const bounds = L.latLngBounds(
      L.latLng(ZAMORA_BOUNDS.southWest[0], ZAMORA_BOUNDS.southWest[1]),
      L.latLng(ZAMORA_BOUNDS.northEast[0], ZAMORA_BOUNDS.northEast[1])
    );

    this.map = L.map(el, {
      center: this.center(),
      zoom: this.zoom(),
      maxBounds: bounds,
      maxBoundsViscosity: 1.0,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(this.map);

    // Emit map instance outside Angular zone to avoid change detection on every leaflet event
    this.ngZone.runOutsideAngular(() => {
      this.mapReady.emit(this.map);
    });
  }

  /** Expose the underlying Leaflet map for parent components */
  getMap(): any {
    return this.map;
  }

  getLeaflet(): any {
    return this.L;
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }
}
