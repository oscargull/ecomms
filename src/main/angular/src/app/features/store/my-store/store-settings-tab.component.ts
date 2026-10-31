import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { Business, BusinessApiService } from '../../../core/services/api/business-api.service';

@Component({
  selector: 'app-store-settings-tab',
  imports: [TranslocoModule, HlmButtonImports, HlmInputImports, HlmLabelImports],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <div class="max-w-lg space-y-4">
        <h3 class="text-lg font-semibold text-foreground">{{ t('store.settings.title') }}</h3>
        <div class="space-y-2">
          <label hlmLabel for="opening-hours">{{ t('store.settings.openingHours') }}</label>
          <input
            hlmInput
            id="opening-hours"
            type="text"
            [value]="openingHours()"
            (change)="openingHours.set($any($event.target).value)"
          />
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div class="space-y-2">
            <label hlmLabel for="radius">{{ t('store.settings.deliveryRadius') }}</label>
            <input
              hlmInput
              id="radius"
              type="number"
              min="0"
              step="0.1"
              [value]="radius() ?? ''"
              (change)="setRadius($any($event.target).value)"
            />
          </div>
          <div class="space-y-2">
            <label hlmLabel for="extra-cost">{{ t('store.settings.extraCost') }}</label>
            <input
              hlmInput
              id="extra-cost"
              type="number"
              min="0"
              step="0.01"
              [value]="extraCost() ?? ''"
              (change)="setExtraCost($any($event.target).value)"
            />
          </div>
        </div>
        @if (saved()) {
          <p class="text-sm text-primary">{{ t('store.settings.saved') }}</p>
        }
        <button hlmBtn (click)="save()" [disabled]="saving()">
          {{ saving() ? t('common.saving') : t('store.settings.save') }}
        </button>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StoreSettingsTabComponent {
  readonly business = input<Business | null>(null);

  protected readonly openingHours = signal('');
  protected readonly radius = signal<number | null>(null);
  protected readonly extraCost = signal<number | null>(null);
  protected readonly saving = signal(false);
  protected readonly saved = signal(false);

  private readonly businessApi = inject(BusinessApiService);

  constructor() {
    effect(() => {
      const b = this.business();
      if (!b) return;
      this.openingHours.set(b.opening_hours ?? '');
      this.radius.set(b.delivery_radius_km ?? null);
      this.extraCost.set(b.delivery_extra_cost_outside_radius ?? null);
    });
  }

  protected setRadius(value: string): void {
    this.radius.set(value === '' ? null : Number(value));
  }

  protected setExtraCost(value: string): void {
    this.extraCost.set(value === '' ? null : Number(value));
  }

  protected save(): void {
    this.saving.set(true);
    this.saved.set(false);
    this.businessApi
      .updateConfig({
        openingHours: this.openingHours(),
        delivery_radius_km: this.radius(),
        delivery_extra_cost_outside_radius: this.extraCost() ?? 0,
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.saved.set(true);
        },
        error: () => this.saving.set(false),
      });
  }
}
