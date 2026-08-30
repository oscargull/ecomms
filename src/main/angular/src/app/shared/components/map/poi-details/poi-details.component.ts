import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { PoiResult } from '../../../../features/map/services/poi-detection.service';

@Component({
  selector: 'app-poi-details',
  changeDetection: ChangeDetectionStrategy.Default,
  template: /*html*/ `
    <div class="min-w-[250px] max-w-[300px] rounded-xl border border-border bg-card p-4 shadow-lg">
      <div class="mb-2 flex items-center gap-2">
        <span class="text-lg">{{ getCategoryIcon() }}</span>
        <h5 class="text-base font-semibold text-card-foreground">
          {{ poi().tags?.['name'] || 'Unnamed location' }}
        </h5>
      </div>
      <p class="mb-3 text-sm text-muted-foreground">
        {{ getCategoryName() }}
      </p>

      <div class="space-y-2 border-t border-border pt-3">
        @if (poi().tags?.['addr:street']) {
          <div>
            <span class="text-sm font-medium text-card-foreground">📍 Address:</span>
            <p class="text-sm text-muted-foreground">
              {{ poi().tags['addr:street'] }} {{ poi().tags['addr:housenumber'] }}
              @if (poi().tags['addr:postcode']) {, {{ poi().tags['addr:postcode'] }} }
              @if (poi().tags['addr:city']) {, {{ poi().tags['addr:city'] }} }
            </p>
          </div>
        }
        @if (poi().tags?.['phone']) {
          <div>
            <span class="text-sm font-medium text-card-foreground">📞 Phone:</span>
            <span class="text-sm text-muted-foreground">{{ poi().tags['phone'] }}</span>
          </div>
        }
        @if (poi().tags?.['website']) {
          <div>
            <span class="text-sm font-medium text-card-foreground">🌐 Website:</span>
            <a
              [href]="poi().tags['website'].startsWith('http') ? poi().tags['website'] : 'https://' + poi().tags['website']"
              target="_blank"
              rel="noopener noreferrer"
              class="break-all text-sm text-primary underline"
            >
              {{ poi().tags['website'] }}
            </a>
          </div>
        }
        @if (poi().tags?.['opening_hours']) {
          <div>
            <span class="text-sm font-medium text-card-foreground">🕒 Hours:</span>
            <span class="text-sm text-muted-foreground">{{ poi().tags['opening_hours'] }}</span>
          </div>
        }
        @if (poi().tags?.['cuisine']) {
          <div>
            <span class="text-sm font-medium text-card-foreground">🍴 Cuisine:</span>
            <span class="text-sm text-muted-foreground">{{ poi().tags['cuisine'] }}</span>
          </div>
        }
      </div>

      <div class="mt-3 border-t border-border pt-2">
        <p class="text-xs text-muted-foreground italic">
          OpenStreetMap data • ID: {{ poi().id }}
        </p>
      </div>
    </div>
  `,
})
export class PoiDetailsComponent {
  poi = input.required<PoiResult>();

  getCategoryIcon(): string {
    const tags = this.poi().tags || {};
    if (tags['shop']) return '🛍️';
    if (tags['amenity'] === 'restaurant' || tags['amenity'] === 'cafe') return '🍽️';
    if (tags['amenity'] === 'bank' || tags['amenity'] === 'atm') return '🏦';
    if (tags['amenity'] === 'pharmacy') return '💊';
    if (tags['amenity'] === 'hospital' || tags['amenity'] === 'clinic') return '🏥';
    if (tags['tourism'] === 'hotel') return '🏨';
    return '📍';
  }

  getCategoryName(): string {
    const tags = this.poi().tags || {};
    if (tags['shop']) return `Shop: ${tags['shop']}`;
    if (tags['amenity']) return `Service: ${tags['amenity']}`;
    if (tags['tourism']) return `Tourism: ${tags['tourism']}`;
    if (tags['office']) return `Office: ${tags['office']}`;
    return 'Point of interest';
  }
}
