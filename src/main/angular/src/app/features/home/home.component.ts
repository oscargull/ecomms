import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  Inject,
  PLATFORM_ID,
  effect,
  signal,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { StoreMapComponent } from '../../shared/components/map/store-map/store-map.component';
import { ProductCatalogComponent } from './product-catalog/product-catalog.component';
import { cn } from '../../shared/utils/cn';
import { CustomerApiService } from '../../core/services/api/customer-api.service';

type HomeView = 'map' | 'catalog';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [TranslocoModule, RouterLink, StoreMapComponent, ProductCatalogComponent],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <div class="flex h-full min-h-0 flex-col">
        <header class="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b-2 border-border px-4 py-3 sm:px-5">
          <h1 class="text-2xl font-bold tracking-tight text-foreground">{{ t('home.title') }}</h1>
          <div class="grid grid-cols-2 border-2 border-border" role="group">
            <button type="button" [class]="viewButtonClass('map')" [attr.aria-pressed]="currentView() === 'map'" (click)="setView('map')">{{ t('home.viewMap') }}</button>
            <button type="button" [class]="viewButtonClass('catalog')" class="border-l-2 border-border" [attr.aria-pressed]="currentView() === 'catalog'" (click)="setView('catalog')">{{ t('home.viewCatalog') }}</button>
          </div>
        </header>

        @if (needsAddress()) {
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:px-6 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100">
            <span>{{ 'home.addressNudge' | transloco }}</span>
            <a routerLink="/settings" class="font-semibold underline">{{ 'settings.address.change' | transloco }}</a>
          </div>
        }

        <div class="min-h-0 flex-1">
          @if (currentView() === 'map') {
            <app-store-map [showDeliveries]="true" class="block h-full w-full" />
          } @else {
            <app-product-catalog class="block h-full w-full" />
          }
        </div>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements OnInit {
  protected readonly currentView = signal<HomeView>('catalog');
  private readonly isBrowser: boolean;
  protected readonly needsAddress = signal(false);
  private readonly customerApi = inject(CustomerApiService);

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
    if (this.isBrowser) {
      const saved = localStorage.getItem('amazin.home.view');
      if (saved === 'map' || saved === 'catalog') this.currentView.set(saved);
    }

    effect(() => {
      if (this.isBrowser) localStorage.setItem('amazin.home.view', this.currentView());
    });
  }

  protected setView(view: HomeView): void {
    this.currentView.set(view);
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;
    this.customerApi.getMyCustomer().subscribe(customer => {
      this.needsAddress.set(!customer.location?.latitude || !customer.location?.longitude);
    });
  }

  protected viewButtonClass(view: HomeView): string {
    const active = this.currentView() === view;
    return cn(
      'min-h-9 px-4 text-sm font-semibold transition-colors',
      active ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-accent',
    );
  }
}
