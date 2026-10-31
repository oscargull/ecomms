import { ChangeDetectionStrategy, Component, inject, signal, viewChild } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import {
  CardComponent,
  CardContentComponent,
  CardDescriptionComponent,
  CardFooterComponent,
  CardHeaderComponent,
  CardTitleComponent,
} from '../../../shared/components/ui/card/card.component';
import { ButtonComponent } from '../../../shared/components/ui/button/button.component';
import { ModalComponent } from '../../../shared/components/ui/modal/modal.component';
import { LeafletMapComponent } from '../../../shared/components/map/leaflet-map/leaflet-map.component';
import { PoiDetectorDirective } from '../../../shared/components/map/leaflet-map/poi-detector.directive';
import { PoiDetailsComponent } from '../../../shared/components/map/poi-details/poi-details.component';
import { PoiResult } from '../../../features/map/services/poi-detection.service';
import { BusinessApiService } from '../../../core/services/api/business-api.service';
import { AuthService } from '../../../core/services/state/auth.service';

/** Maps OpenStreetMap tags to a backend BusinessType. */
function mapOSMTagsToTipo(tags: Record<string, string>): string {
  if (tags['shop']) {
    const shop = tags['shop'].toLowerCase();
    if (shop.includes('supermarket')) return 'shop_supermarket';
    if (shop.includes('convenience')) return 'shop_convenience';
    if (shop.includes('bakery')) return 'shop_bakery';
    if (shop.includes('butcher')) return 'shop_butcher';
    if (shop.includes('seafood')) return 'shop_seafood';
    if (shop.includes('greengrocer')) return 'shop_greengrocer';
    if (shop.includes('alcohol')) return 'shop_alcohol';
    if (shop.includes('department')) return 'shop_department_store';
    return 'shop_convenience';
  }
  if (tags['amenity']) {
    const amenity = tags['amenity'].toLowerCase();
    if (amenity === 'restaurant') return 'amenity_restaurant';
    if (amenity === 'cafe') return 'amenity_cafe';
    if (amenity === 'bar') return 'amenity_bar';
    if (amenity === 'pub') return 'amenity_pub';
    if (amenity === 'fast_food') return 'amenity_fast_food';
    if (amenity === 'biergarten') return 'amenity_biergarten';
    if (amenity === 'food_court') return 'amenity_food_court';
    if (amenity === 'pharmacy') return 'amenity_pharmacy';
    if (amenity === 'bank') return 'amenity_bank';
    if (amenity === 'atm') return 'amenity_atm';
    if (amenity === 'post_office') return 'amenity_post_office';
    if (amenity === 'hospital') return 'amenity_hospital';
    if (amenity === 'clinic') return 'amenity_clinic';
  }
  if (tags['tourism']) {
    const tourism = tags['tourism'].toLowerCase();
    if (tourism === 'hotel') return 'tourism_hotel';
    if (tourism === 'hostel') return 'tourism_hostel';
    if (tourism === 'guest_house') return 'tourism_guest_house';
    if (tourism === 'motel') return 'tourism_motel';
  }
  if (tags['office']) return 'office_company';
  return 'other';
}

/** Builds a readable address from OSM addr:* tags. */
function extractAddress(tags: Record<string, string>): string | undefined {
  const parts: string[] = [];
  if (tags['addr:street']) {
    let street = tags['addr:street'];
    if (tags['addr:housenumber']) street += ' ' + tags['addr:housenumber'];
    parts.push(street);
  }
  if (tags['addr:city']) parts.push(tags['addr:city']);
  if (tags['addr:postcode']) parts.push(tags['addr:postcode']);
  return parts.join(', ') || undefined;
}

@Component({
  selector: 'app-my-store',
  imports: [
    TranslocoModule,
    CardComponent,
    CardHeaderComponent,
    CardTitleComponent,
    CardDescriptionComponent,
    CardContentComponent,
    CardFooterComponent,
    ButtonComponent,
    ModalComponent,
    LeafletMapComponent,
    PoiDetectorDirective,
    PoiDetailsComponent,
  ],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <section class="p-6">
        @if (auth.hasStore()) {
          <h2 class="text-2xl font-bold text-foreground">{{ t('store.myStore') }}</h2>
          <p class="mt-2 text-muted-foreground">{{ t('store.ownedSoon') }}</p>
        } @else {
          <div class="max-w-2xl">
            <app-card>
              <app-card-header>
                <app-card-title>{{ t('store.enable.title') }}</app-card-title>
                <app-card-description>{{ t('store.enable.description') }}</app-card-description>
              </app-card-header>
              <app-card-content>
                @if (error()) {
                  <p class="text-sm text-destructive">{{ t('common.error') }}</p>
                }
              </app-card-content>
              <app-card-footer>
                <app-button (onClick)="openPicker()" [disabled]="saving()">
                  {{ saving() ? t('common.saving') : t('store.enable.pick') }}
                </app-button>
              </app-card-footer>
            </app-card>
          </div>
        }
      </section>

      <app-modal [isOpen]="pickerOpen()" [title]="t('store.enable.title')" (close)="closePicker()">
        <div class="h-72 w-full min-w-72 overflow-hidden rounded-lg border border-border sm:w-[32rem]">
          <app-leaflet-map (mapReady)="onMapReady($event)">
            <div appPoiDetector (poiDetected)="onPoiDetected($event)" (poiDismissed)="onPoiDismissed()"></div>
          </app-leaflet-map>
        </div>
        @if (selectedPoi(); as poi) {
          <div class="mt-3 flex justify-center">
            <app-poi-details [poi]="poi" />
          </div>
        } @else {
          <p class="mt-3 text-sm text-muted-foreground">{{ t('store.enable.hint') }}</p>
        }
        <div footer class="flex justify-end gap-2">
          <app-button variant="outline" (onClick)="closePicker()">{{ t('common.cancel') }}</app-button>
          <app-button [disabled]="!selectedPoi() || saving()" (onClick)="confirm()">
            {{ saving() ? t('common.saving') : t('store.enable.submit') }}
          </app-button>
        </div>
      </app-modal>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyStoreComponent {
  protected readonly auth = inject(AuthService);
  protected readonly pickerOpen = signal(false);
  protected readonly selectedPoi = signal<PoiResult | null>(null);
  protected readonly saving = signal(false);
  protected readonly error = signal(false);

  private readonly businessApi = inject(BusinessApiService);
  private readonly poiDetector = viewChild(PoiDetectorDirective);

  protected openPicker(): void {
    this.selectedPoi.set(null);
    this.error.set(false);
    this.pickerOpen.set(true);
  }

  protected closePicker(): void {
    this.pickerOpen.set(false);
    this.selectedPoi.set(null);
  }

  protected onMapReady(map: any): void {
    this.poiDetector()?.init(map);
  }

  protected onPoiDetected(poi: PoiResult): void {
    this.selectedPoi.set(poi);
  }

  protected onPoiDismissed(): void {
    this.selectedPoi.set(null);
  }

  protected confirm(): void {
    const poi = this.selectedPoi();
    if (!poi || this.saving()) return;
    const tags = poi.tags || {};
    this.saving.set(true);
    this.error.set(false);
    this.businessApi
      .registerBusiness({
        name: tags['name'] || 'Negocio sin nombre',
        type: mapOSMTagsToTipo(tags),
        latitude: poi.lat,
        longitude: poi.lon,
        fullAddress: extractAddress(tags),
        city: tags['addr:city'] || undefined,
        postalCode: tags['addr:postcode'] || undefined,
        country: tags['addr:country'] || 'España',
        phone: tags['phone'] || undefined,
        website: tags['website'] || tags['contact:website'] || undefined,
        source: 'OSM',
      })
      .subscribe({
        next: business => this.selectBusiness(business.business_id),
        error: () => this.fail(),
      });
  }

  private selectBusiness(businessId: number): void {
    this.businessApi.claimBusiness(businessId).subscribe({
      next: () =>
        this.auth.loadBusiness().subscribe({
          next: () => {
            this.saving.set(false);
            this.closePicker();
          },
          error: () => this.fail(),
        }),
      error: () => this.fail(),
    });
  }

  private fail(): void {
    this.saving.set(false);
    this.error.set(true);
  }
}
