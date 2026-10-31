import {
  Component,
  input,
  output,
  signal,
  computed,
  OnInit,
  inject,
  ChangeDetectionStrategy,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { BusinessApiService, InventoryItem } from '../../../../core/services/api/business-api.service';
import { getNegocioIconPath } from '../../../../features/map/services/business-marker.service';

@Component({
  selector: 'app-store-detail-modal',
  standalone: true,
  imports: [DecimalPipe, HlmDialogImports, HlmSkeletonImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: /*html*/ `
    <hlm-dialog [state]="'open'" (closed)="close.emit()">
      <hlm-dialog-content *hlmDialogPortal="let ctx" [showCloseButton]="false" class="sm:max-w-4xl">
        <hlm-dialog-header>
          <h3 hlmDialogTitle>{{ store().name || 'Store' }}</h3>
        </hlm-dialog-header>
        <div class="space-y-6">
        <!-- Store Info -->
        <div class="rounded-lg bg-muted/50 p-4">
          <div class="flex items-start gap-4">
            @if (iconPath) {
              <img [src]="iconPath" [alt]="store().type || 'Store'" class="h-12 w-12 object-contain" />
            }
            <div class="flex-1 space-y-2">
              <h4 class="text-lg font-semibold text-card-foreground">{{ store().name }}</h4>
              @if (store().type) {
                <p class="text-sm text-muted-foreground">{{ store().type }}</p>
              }
              <div class="grid grid-cols-1 gap-2 text-sm md:grid-cols-2">
                @if (store().location?.fullAddress || store().address) {
                  <div class="flex items-start gap-2">
                    <span>📍</span>
                    <span class="text-muted-foreground">{{ store().location?.fullAddress || store().address }}</span>
                  </div>
                }
                @if (store().phone) {
                  <div class="flex items-center gap-2">
                    <span>📞</span>
                    <span class="text-muted-foreground">{{ store().phone }}</span>
                  </div>
                }
                @if (store().website) {
                  <div class="flex items-center gap-2">
                    <span>🌐</span>
                    <a
                      [href]="store().website"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="text-primary underline"
                    >
                      {{ store().website }}
                    </a>
                  </div>
                }
                @if (store().rating) {
                  <div class="flex items-center gap-2">
                    <span>⭐</span>
                    <span class="text-muted-foreground">
                      {{ store().rating | number:'1.1-1' }}
                      @if (store().total_ratings) {
                        ({{ store().total_ratings }} {{ store().total_ratings === 1 ? 'rating' : 'ratings' }})
                      }
                    </span>
                  </div>
                }
              </div>
            </div>
          </div>
        </div>

        <!-- Search and filters -->
        <div class="flex gap-3">
          <input
            type="text"
            class="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            [placeholder]="'Search products...'"
            [value]="searchTerm()"
            (input)="searchTerm.set($any($event.target).value)"
          />
          <select
            class="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            [value]="selectedCategory()"
            (change)="selectedCategory.set($any($event.target).value)"
          >
            @for (cat of categories(); track cat) {
              <option [value]="cat">{{ cat === 'all' ? 'All categories' : cat }}</option>
            }
          </select>
        </div>

        <!-- Product list -->
        @if (loading()) {
          <div class="space-y-3">
            @for (i of [1,2,3,4]; track i) {
              <div hlmSkeleton class="h-20 w-full"></div>
            }
          </div>
        } @else if (error()) {
          <div class="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-center text-sm text-destructive">
            {{ error() }}
          </div>
        } @else if (filteredProducts().length === 0) {
          <div class="py-8 text-center text-muted-foreground">
            <p class="text-2xl">📦</p>
            <p class="mt-2">
              @if (searchTerm()) {
                No products found for "{{ searchTerm() }}"
              } @else {
                No products available in this store
              }
            </p>
          </div>
        } @else {
          <div class="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            @for (product of filteredProducts(); track product.code || product.product_id) {
              <div class="overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-md">
                @if (product.imageUrl) {
                  <img [src]="product.imageUrl" [alt]="product.title" class="h-32 w-full object-cover" />
                } @else {
                  <div class="flex h-32 w-full items-center justify-center bg-muted text-2xl">📦</div>
                }
                <div class="space-y-1 p-3">
                  <h4 class="text-sm font-medium text-card-foreground line-clamp-2">{{ product.title || 'Product' }}</h4>
                  @if (product.category) {
                    <p class="text-xs text-muted-foreground">{{ product.category }}</p>
                  }
                  @if (product.price) {
                    <p class="text-sm font-semibold text-primary">{{ product.price | number:'1.2-2' }} €</p>
                  }
                </div>
              </div>
            }
          </div>
        }
        </div>
        <hlm-dialog-footer>
          <button hlmBtn variant="secondary" hlmDialogClose>Close</button>
        </hlm-dialog-footer>
      </hlm-dialog-content>
    </hlm-dialog>
  `,
})
export class StoreDetailModalComponent implements OnInit {
  store = input.required<any>();
  close = output<void>();

  private businessApi = inject(BusinessApiService);

  products = signal<InventoryItem[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  searchTerm = signal('');
  selectedCategory = signal('all');

  iconPath: string = '';

  categories = computed(() => {
    const cats = new Set(this.products().map(p => p.category).filter(Boolean));
    return ['all', ...Array.from(cats)];
  });

  filteredProducts = computed(() => {
    const search = this.searchTerm().toLowerCase();
    const category = this.selectedCategory();

    return this.products().filter(product => {
      const matchesSearch = !search ||
        (product.title || '').toLowerCase().includes(search) ||
        (product.description || '').toLowerCase().includes(search);
      const matchesCategory = category === 'all' ||
        (product.category || '').toLowerCase() === category.toLowerCase();
      return matchesSearch && matchesCategory;
    });
  });

  ngOnInit(): void {
    const store = this.store();
    this.iconPath = getNegocioIconPath(store?.type);

    const storeId = store?.business_id ?? store?.businessId;
    if (storeId) {
      this.loadProducts(storeId);
    } else {
      this.loading.set(false);
    }
  }

  private loadProducts(storeId: number): void {
    this.businessApi.getInventoryOnSale(storeId).subscribe({
      next: (items) => {
        // Normalize field names from API response
        const normalized = items.map(item => ({
          ...item,
          title: item.title || item.nombre,
          imageUrl: item.imageUrl || item.imagen,
          product_id: item.product_id || item.productId,
        }));
        this.products.set(normalized);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error fetching products:', err);
        this.error.set('Could not load product catalog');
        this.loading.set(false);
      },
    });
  }
}
