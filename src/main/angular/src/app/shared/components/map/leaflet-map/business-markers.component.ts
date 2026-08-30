import { Component, input, output, effect, OnDestroy, NgZone, ChangeDetectionStrategy } from '@angular/core';
import { Business } from '../../../../core/services/api/business-api.service';
import { createBusinessIcon } from '../../../../features/map/services/business-marker.service';

@Component({
  selector: 'app-business-markers',
  template: `<!-- Markers are managed imperatively on the Leaflet map -->`,
  changeDetection: ChangeDetectionStrategy.Default,
})
export class BusinessMarkersComponent implements OnDestroy {
  businesses = input.required<Business[]>();
  storeSelected = output<Business>();

  private map: any = null;
  private L: any = null;
  private markers: any[] = [];

  constructor(private ngZone: NgZone) {}

  /** Called by parent after map is ready */
  init(map: any, L: any): void {
    this.map = map;
    this.L = L;
    this.renderMarkers(this.businesses());
  }

  constructor_effect = effect(() => {
    const businesses = this.businesses();
    if (this.map && this.L) {
      this.renderMarkers(businesses);
    }
  });

  private renderMarkers(businesses: Business[]): void {
    if (!this.map || !this.L) return;

    // Clear existing markers
    this.markers.forEach(m => m.remove());
    this.markers = [];

    const L = this.L;

    businesses.forEach(business => {
      const lat = business.latitude ?? business.location?.latitude;
      const lng = business.longitude ?? business.location?.longitude;

      if (lat == null || lng == null || isNaN(lat) || isNaN(lng)) return;

      const icon = createBusinessIcon(L, business.type);
      const marker = L.marker([lat, lng], { icon })
        .addTo(this.map)
        .bindPopup(this.createPopupContent(business));

      marker.on('click', () => {
        this.ngZone.run(() => {
          this.storeSelected.emit(business);
        });
      });

      this.markers.push(marker);
    });
  }

  private createPopupContent(business: Business): string {
    const name = business.name || 'Store';
    const type = business.type ? `<br><span class="text-muted">${business.type}</span>` : '';
    return `
      <div style="text-align:center">
        <strong>${name}</strong>
        ${type}
        <br>
        <button class="btn btn-sm btn-primary mt-2" id="view-more-${business.business_id}">
          View more
        </button>
      </div>
    `;
  }

  ngOnDestroy(): void {
    this.markers.forEach(m => m.remove());
    this.markers = [];
  }
}
