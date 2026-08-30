import {
  ChangeDetectionStrategy,
  Component,
  Inject,
  PLATFORM_ID,
  effect,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { StoreMapComponent } from '../../shared/components/map/store-map/store-map.component';
import { ProductCatalogComponent } from './product-catalog/product-catalog.component';
import { cn } from '../../shared/utils/cn';

type HomeView = 'map' | 'catalog';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [TranslocoModule, StoreMapComponent, ProductCatalogComponent],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <div class="flex h-full min-h-0 flex-col">
        <header class="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6">
          <h1 class="text-xl font-semibold text-foreground">{{ t('home.title') }}</h1>
          <div class="flex rounded-lg border border-border bg-muted p-1">
            <button type="button" [class]="viewButtonClass('map')" (click)="setView('map')">{{ t('home.viewMap') }}</button>
            <button type="button" [class]="viewButtonClass('catalog')" (click)="setView('catalog')">{{ t('home.viewCatalog') }}</button>
          </div>
        </header>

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
export class HomeComponent {
  protected readonly currentView = signal<HomeView>('catalog');
  private readonly isBrowser: boolean;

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

  protected viewButtonClass(view: HomeView): string {
    const active = this.currentView() === view;
    return cn(
      'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
      active
        ? 'bg-background text-foreground shadow-sm'
        : 'text-muted-foreground hover:text-foreground',
    );
  }
}
