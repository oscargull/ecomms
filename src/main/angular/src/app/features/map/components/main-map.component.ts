import { Component, AfterViewInit, OnDestroy, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

const ZAMORA_CENTER: [number, number] = [41.506, -5.74];
const ZAMORA_ZOOM = 16;

@Component({
  selector: 'app-main-map',
  imports: [],
  template: `
    <div class="main-map-container">
      <div id="map" class="map"></div>
    </div>
  `,
  styles: [`
    .main-map-container {
      width: 100%;
      height: 100%;
      min-height: 100vh;
    }
    .map {
      width: 100%;
      height: 100%;
      min-height: 100vh;
    }
  `]
})
export class MainMapComponent implements AfterViewInit, OnDestroy {
  private map: any = null;
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit(): void {
    if (this.isBrowser) {
      import('leaflet').then(L => {
        this.initMap(L);
      }).catch(err => {
        console.error('Error loading Leaflet library:', err);
      });
    }
  }

  private initMap(L: any): void {
    // Fix default icon paths (same as React version)
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });

    // Initialize map centered on Zamora
    this.map = L.map('map', {
      center: ZAMORA_CENTER,
      zoom: ZAMORA_ZOOM,
    });

    // Add OpenStreetMap tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(this.map);

    // Add a marker at Zamora center
    L.marker(ZAMORA_CENTER)
      .addTo(this.map)
      .bindPopup('<strong>Zamora, Spain</strong><br>Center of the city')
      .openPopup();
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }
}
