import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import { Subject, switchMap } from 'rxjs';
import {
  Product,
  ProductApiService,
} from '../../../core/services/api/product-api.service';
import { ProductCardComponent } from '../../../shared/components/cards/product-card/product-card.component';
import { ButtonComponent } from '../../../shared/components/ui/button/button.component';
import { InputComponent } from '../../../shared/components/ui/input/input.component';
import { LoadingSpinnerComponent } from '../../../shared/components/ui/loading-spinner/loading-spinner.component';

type SortBy = 'name' | 'price';

@Component({
  selector: 'app-product-catalog',
  standalone: true,
  imports: [
    FormsModule,
    TranslocoModule,
    ProductCardComponent,
    ButtonComponent,
    InputComponent,
    LoadingSpinnerComponent,
  ],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <div class="flex h-full min-h-0 flex-col">
        <form
          class="grid gap-3 border-b border-border p-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_180px_180px]"
          (submit)="handleSearch($event)"
        >
          <app-input
            type="text"
            [placeholder]="t('catalog.searchPlaceholder')"
            [(ngModel)]="searchTerm"
            ngModel
            name="search"
          />
          <select
            class="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
            [attr.aria-label]="t('catalog.category')"
            [value]="selectedCategory()"
            (change)="onCategoryChange($event)"
          >
            <option value="all">{{ t('catalog.allCategories') }}</option>
            @for (category of categories(); track category) {
              <option [value]="category">{{ category }}</option>
            }
          </select>
          <select
            class="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
            [attr.aria-label]="t('catalog.sort')"
            (change)="onSortChange($event)"
          >
            <option value="name">{{ t('catalog.sortName') }}</option>
            <option value="price">{{ t('catalog.sortPrice') }}</option>
          </select>
          <app-button type="submit" class="lg:col-span-3" [disabled]="loading()">{{ t('catalog.search') }}</app-button>
        </form>

        <div class="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
          @if (loading()) {
            <div class="py-20">
              <app-loading-spinner [message]="t('catalog.loading')" />
            </div>
          } @else if (visibleProducts().length === 0) {
            <p class="py-20 text-center text-muted-foreground">{{ t('catalog.noResults') }}</p>
          } @else {
            <div class="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
              @for (product of visibleProducts(); track product.code) {
                <app-product-card [product]="product" (select)="selectProduct($event)" />
              }
            </div>
          }
        </div>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductCatalogComponent implements OnDestroy {
  protected readonly searchTerm = signal('');
  protected readonly categories = signal<string[]>([]);
  protected readonly selectedCategory = signal('all');
  protected readonly sortBy = signal<SortBy>('name');
  protected readonly visibleProducts = signal<Product[]>([]);
  protected readonly loading = signal(false);
  private readonly products = signal<Product[]>([]);
  private readonly reload$ = new Subject<string>();
  private readonly api = inject(ProductApiService);
  private readonly router = inject(Router);

  constructor() {
    this.api.getCategories().subscribe(categories => {
      this.categories.set([...new Set(categories)].sort((a, b) => a.localeCompare(b)));
    });

    this.reload$
      .pipe(
        switchMap(query => {
          this.loading.set(true);
          const trimmed = query.trim();
          return trimmed.length >= 2
            ? this.api.semanticSearch(trimmed, 50, 0.3)
            : this.api.getActiveProducts();
        }),
      )
      .subscribe({
        next: response => {
          const results = Array.isArray(response) ? response : response.results || [];
          this.products.set(results);
          this.applyFilters();
          this.loading.set(false);
        },
        error: () => {
          this.products.set([]);
          this.applyFilters();
          this.loading.set(false);
        },
      });

    this.reload$.next('');
  }

  ngOnDestroy(): void {
    this.reload$.complete();
  }

  protected handleSearch(event: Event): void {
    event.preventDefault();
    this.reload$.next(this.searchTerm());
  }

  protected onCategoryChange(event: Event): void {
    this.selectedCategory.set((event.target as HTMLSelectElement).value);
    this.applyFilters();
  }

  protected onSortChange(event: Event): void {
    this.sortBy.set((event.target as HTMLSelectElement).value as SortBy);
    this.applyFilters();
  }

  protected selectProduct(product: Product): void {
    this.router.navigate(['/product', product.code]);
  }

  private applyFilters(): void {
    const category = this.normalize(this.selectedCategory());
    let result = this.products().filter(product => {
      if (this.selectedCategory() === 'all') return true;
      return (product.category || '')
        .split(',')
        .some(value => this.normalize(value) === category);
    });

    result = [...result].sort((a, b) => {
      if (this.sortBy() === 'price') return (a.price ?? Number.POSITIVE_INFINITY) - (b.price ?? Number.POSITIVE_INFINITY);
      return (a.title || '').localeCompare(b.title || '');
    });
    this.visibleProducts.set(result);
  }

  private normalize(value: string): string {
    return value.trim().toLowerCase();
  }
}
