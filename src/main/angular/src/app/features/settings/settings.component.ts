import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { PageHeaderComponent } from '../../shared/components/layout-helpers/page-header/page-header.component';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { MapPickerComponent, SelectedLocation } from '../../shared/components/map/map-picker/map-picker.component';
import { Customer, CustomerApiService } from '../../core/services/api/customer-api.service';

@Component({
  selector: 'app-settings',
  imports: [TranslocoModule, PageHeaderComponent, HlmCardImports, HlmButtonImports, MapPickerComponent],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <section class="p-6">
        <app-page-header [title]="t('settings.title')" [subtitle]="t('settings.address.subtitle')" />
        <div class="mt-6 max-w-2xl">
          <hlm-card>
            <hlm-card-header>
              <h3 hlmCardTitle>{{ t('settings.address.title') }}</h3>
              <p hlmCardDescription>{{ addressLabel() || t('settings.address.empty') }}</p>
            </hlm-card-header>
            <div hlmCardContent>
              @if (error()) {
                <p class="text-sm text-destructive">{{ t('common.error') }}</p>
              }
            </div>
            <hlm-card-footer>
              <button hlmBtn (click)="pickerOpen.set(true)" [disabled]="saving()">
                {{ saving() ? t('common.saving') : t('settings.address.change') }}
              </button>
            </hlm-card-footer>
          </hlm-card>
        </div>
      </section>
      <app-map-picker
        [(open)]="pickerOpen"
        [initialLocation]="customer()?.location || null"
        (locationSelected)="saveLocation($event)"
      />
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent implements OnInit {
  protected readonly pickerOpen = signal(false);
  protected readonly customer = signal<Customer | null>(null);
  protected readonly saving = signal(false);
  protected readonly error = signal(false);
  private readonly customerApi = inject(CustomerApiService);

  ngOnInit(): void {
    this.customerApi.getMyCustomer().subscribe({
      next: customer => this.customer.set(customer),
      error: () => this.error.set(true),
    });
  }

  protected addressLabel(): string {
    const customer = this.customer();
    return customer?.location?.fullAddress || customer?.address || '';
  }

  protected saveLocation(location: SelectedLocation): void {
    this.saving.set(true);
    this.error.set(false);
    this.customerApi
      .updateMyLocation({
        latitude: location.lat,
        longitude: location.lng,
        fullAddress: location.fullAddress,
        city: location.city,
        postalCode: location.postalCode,
        country: location.country,
      })
      .subscribe({
        next: response => {
          this.customer.set(response.customer);
          this.saving.set(false);
        },
        error: () => {
          this.error.set(true);
          this.saving.set(false);
        },
      });
  }
}
