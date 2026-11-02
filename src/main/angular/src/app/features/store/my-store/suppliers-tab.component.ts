import { ChangeDetectionStrategy, Component, inject, input, OnInit, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { Observable, catchError, forkJoin, map, of } from 'rxjs';
import { BusinessApiService } from '../../../core/services/api/business-api.service';
import { OrderApiService } from '../../../core/services/api/order-api.service';
import { Product, ProductApiService } from '../../../core/services/api/product-api.service';
import { Supplier, SupplierApiService } from '../../../core/services/api/supplier-api.service';

interface CartItem {
  product: Product;
  quantity: number;
}

@Component({
  selector: 'app-suppliers-tab',
  imports: [TranslocoModule, DecimalPipe, HlmButtonImports, HlmDialogImports, HlmInputImports],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-semibold text-foreground">{{ t('store.suppliers.title') }}</h3>
          <button hlmBtn size="sm" (click)="openAdd()">{{ t('store.suppliers.addSupplier') }}</button>
        </div>

        @if (suppliers().length) {
          <ul class="space-y-2">
            @for (s of suppliers(); track s.supplier_id) {
              <li class="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3">
                <div class="min-w-0">
                  <p class="truncate font-medium text-foreground">{{ s.name }}</p>
                  <p class="text-sm text-muted-foreground">{{ s.city }} · {{ s.type }}</p>
                </div>
                <button hlmBtn size="sm" variant="outline" (click)="openOrder(s)">
                  {{ t('store.suppliers.newOrder') }}
                </button>
              </li>
            }
          </ul>
        } @else {
          <p class="text-sm text-muted-foreground">{{ t('store.suppliers.empty') }}</p>
        }
      </div>

      <hlm-dialog [state]="addOpen() ? 'open' : 'closed'" (closed)="addOpen.set(false)">
        <hlm-dialog-content *hlmDialogPortal="let ctx" class="sm:max-w-[32rem]">
          <hlm-dialog-header>
            <h3 hlmDialogTitle>{{ t('store.suppliers.addSupplier') }}</h3>
          </hlm-dialog-header>
          <div class="max-h-80 overflow-y-auto">
            @if (availableSuppliers().length) {
              <ul class="space-y-2">
                @for (s of availableSuppliers(); track s.supplier_id) {
                  <li class="flex items-center justify-between gap-3 rounded-lg border border-border p-2">
                    <div class="min-w-0">
                      <p class="truncate text-sm text-foreground">{{ s.name }}</p>
                      <p class="text-xs text-muted-foreground">{{ s.city }} · {{ s.type }}</p>
                    </div>
                    <button hlmBtn size="sm" variant="outline" (click)="addSupplier(s)">{{ t('store.suppliers.add') }}</button>
                  </li>
                }
              </ul>
            } @else {
              <p class="p-4 text-sm text-muted-foreground">{{ t('store.suppliers.noMore') }}</p>
            }
          </div>
          <hlm-dialog-footer>
            <button hlmBtn variant="outline" (click)="addOpen.set(false)">{{ t('common.cancel') }}</button>
          </hlm-dialog-footer>
        </hlm-dialog-content>
      </hlm-dialog>

      <hlm-dialog [state]="orderOpen() ? 'open' : 'closed'" (closed)="orderOpen.set(false)">
        <hlm-dialog-content *hlmDialogPortal="let ctx" class="sm:max-w-[44rem]">
          <hlm-dialog-header>
            <h3 hlmDialogTitle>{{ t('store.suppliers.newOrder') }} — {{ selectedSupplier()?.name }}</h3>
          </hlm-dialog-header>

          <div class="flex gap-2">
            <input
              hlmInput
              class="flex-1"
              type="text"
              [value]="searchQuery()"
              (change)="searchQuery.set($any($event.target).value)"
              (keyup.enter)="doSearch()"
              [placeholder]="t('store.suppliers.searchPlaceholder')"
            />
            <button hlmBtn variant="outline" size="sm" (click)="doSearch()">{{ t('store.suppliers.search') }}</button>
          </div>

          @if (openFoodFactsError()) {
            <p class="mt-3 rounded-lg border border-destructive/30 bg-destructive/10 p-2 text-sm text-destructive">
              {{ t('store.suppliers.openFoodFactsError') }}
            </p>
          }

          <div class="mt-3 max-h-64 space-y-1 overflow-y-auto rounded-lg border border-border">
            <p class="px-3 pt-2 text-xs font-medium text-muted-foreground">
              {{ results().length || searched() ? t('store.suppliers.results') : t('store.suppliers.catalog') }}
            </p>
            @for (p of visibleProducts(); track p.code) {
              <div class="flex items-center gap-2 px-3 py-1.5">
                <div class="min-w-0 flex-1">
                  <div class="flex min-w-0 items-center gap-2">
                    <p class="truncate text-sm text-foreground">{{ p.title }}</p>
                    @if (p.product_id) {
                      <span class="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                        {{ t('store.suppliers.inDb') }}
                      </span>
                    }
                  </div>
                  <p class="text-xs text-muted-foreground">
                    {{ t('store.suppliers.basePrice') }}: {{ basePrice(p) ?? 0 | number : '1.2-2' }} €
                  </p>
                </div>
                <button
                  hlmBtn
                  size="sm"
                  variant="outline"
                  [disabled]="!basePrice(p)"
                  [title]="basePrice(p) ? '' : t('store.suppliers.noBasePrice')"
                  (click)="addToCart(p)"
                >
                  {{ t('store.suppliers.add') }}
                </button>
              </div>
            } @empty {
              <p class="px-3 py-2 text-sm text-muted-foreground">
                {{ searched() ? t('store.suppliers.noPricedProducts') : t('store.suppliers.noProducts') }}
              </p>
            }
          </div>

          @if (cart().length) {
            <div class="mt-3 space-y-1">
              <p class="text-xs font-medium text-muted-foreground">{{ t('store.suppliers.cart') }}</p>
              @for (c of cart(); track c.product.code) {
                <div class="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5">
                  <span class="min-w-0 flex-1 truncate text-sm text-foreground">{{ c.product.title }}</span>
                  <span class="text-xs text-muted-foreground">{{ basePrice(c.product) ?? 0 | number : '1.2-2' }} €</span>
                  <button hlmBtn size="sm" variant="outline" (click)="dec(c)">−</button>
                  <span class="w-8 text-center text-sm">{{ c.quantity }}</span>
                  <button hlmBtn size="sm" variant="outline" (click)="inc(c)">+</button>
                  <button hlmBtn size="sm" variant="outline" (click)="removeFromCart(c)">{{ t('store.suppliers.remove') }}</button>
                </div>
              }
            </div>
          }

          <hlm-dialog-footer>
            <button hlmBtn variant="outline" (click)="orderOpen.set(false)">{{ t('common.cancel') }}</button>
            <button hlmBtn [disabled]="!cart().length || submitting()" (click)="placeOrder()">
              {{ submitting() ? t('common.saving') : t('store.suppliers.placeOrder') }}
            </button>
          </hlm-dialog-footer>
        </hlm-dialog-content>
      </hlm-dialog>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuppliersTabComponent implements OnInit {
  readonly businessId = input.required<number>();

  protected readonly suppliers = signal<Supplier[]>([]);
  protected readonly availableSuppliers = signal<Supplier[]>([]);
  protected readonly addOpen = signal(false);
  protected readonly orderOpen = signal(false);
  protected readonly selectedSupplier = signal<Supplier | null>(null);
  protected readonly catalog = signal<Product[]>([]);
  protected readonly results = signal<Product[]>([]);
  protected readonly searched = signal(false);
  protected readonly openFoodFactsError = signal(false);
  protected readonly searchQuery = signal('');
  protected readonly cart = signal<CartItem[]>([]);
  protected readonly submitting = signal(false);

  private readonly businessApi = inject(BusinessApiService);
  private readonly supplierApi = inject(SupplierApiService);
  private readonly productApi = inject(ProductApiService);
  private readonly orderApi = inject(OrderApiService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.loadSuppliers();
  }

  protected visibleProducts(): Product[] {
    return this.results().length || this.searched() ? this.results() : this.catalog();
  }

  protected openAdd(): void {
    this.addOpen.set(true);
    this.supplierApi.getAll().subscribe(list => {
      const mine = new Set(this.suppliers().map(s => s.supplier_id));
      this.availableSuppliers.set((list || []).filter(s => !mine.has(s.supplier_id)));
    });
  }

  protected addSupplier(s: Supplier): void {
    this.businessApi.addSupplier(this.businessId(), s.supplier_id).subscribe(() => {
      this.loadSuppliers();
      this.addOpen.set(false);
    });
  }

  protected openOrder(s: Supplier): void {
    this.selectedSupplier.set(s);
    this.cart.set([]);
    this.results.set([]);
    this.searched.set(false);
    this.openFoodFactsError.set(false);
    this.searchQuery.set('');
    this.orderOpen.set(true);
    this.supplierApi.getCatalog(s.supplier_id).subscribe(res => this.catalog.set(res?.products || []));
  }

  protected doSearch(): void {
    const q = this.searchQuery().trim();
    if (!q) {
      this.results.set([]);
      this.searched.set(false);
      this.openFoodFactsError.set(false);
      return;
    }
    this.openFoodFactsError.set(false);
    forkJoin({
      local: this.productApi.semanticSearch(q, 20, 0.3).pipe(
        map(response => (Array.isArray(response) ? response : response.results || [])),
        catchError(() => of([])),
      ),
      remote: this.productApi.searchOpenFoodFacts(q, 20).pipe(
        catchError(() => {
          this.openFoodFactsError.set(true);
          return of([]);
        }),
      ),
    }).subscribe(({ local, remote }) => {
      this.searched.set(true);
      const merged = new Map(remote.map(product => [product.code, product]));
      for (const product of local) merged.set(product.code, product);
      this.results.set([...merged.values()]);
    });
  }

  protected addToCart(product: Product): void {
    this.cart.update(cart => {
      const i = cart.findIndex(c => c.product.code === product.code);
      if (i >= 0) {
        const copy = [...cart];
        copy[i] = { ...copy[i], quantity: copy[i].quantity + 1 };
        return copy;
      }
      return [...cart, { product, quantity: 1 }];
    });
  }

  protected inc(c: CartItem): void {
    this.cart.update(cart => cart.map(x => (x.product.code === c.product.code ? { ...x, quantity: x.quantity + 1 } : x)));
  }

  protected dec(c: CartItem): void {
    this.cart.update(cart =>
      cart
        .map(x => (x.product.code === c.product.code ? { ...x, quantity: x.quantity - 1 } : x))
        .filter(x => x.quantity > 0),
    );
  }

  protected removeFromCart(c: CartItem): void {
    this.cart.update(cart => cart.filter(x => x.product.code !== c.product.code));
  }

  protected placeOrder(): void {
    const supplier = this.selectedSupplier();
    const cart = this.cart();
    if (!supplier || !cart.length || this.submitting()) return;
    this.submitting.set(true);
    forkJoin(cart.map(c => this.resolveProduct(c.product))).subscribe({
      next: resolved => {
        const items = resolved.map((p, i) => ({
          productId: p.product_id!,
          quantity: cart[i].quantity,
          unitPrice: this.basePrice(p) ?? 0,
        }));
        this.orderApi
          .createOrderWithItems({ businessId: this.businessId(), supplierId: supplier.supplier_id, status: 'PLANNED' }, items)
          .subscribe({
            next: () => {
              this.submitting.set(false);
              this.orderOpen.set(false);
              this.cart.set([]);
              this.router.navigate(['/orders-incoming']);
            },
            error: () => this.submitting.set(false),
          });
      },
      error: () => this.submitting.set(false),
    });
  }

  // OFF catalog products lack a DB id; ensure each is persisted, then order against its product_id.
  private resolveProduct(product: Product): Observable<Product> {
    return this.productApi.getProductByCode(product.code).pipe(
      catchError(() => this.productApi.saveProduct(product).pipe(map(res => res.product))),
    );
  }

  private loadSuppliers(): void {
    this.supplierApi.getByBusiness(this.businessId()).subscribe(list => this.suppliers.set(list || []));
  }

  protected basePrice(product: Product): number | undefined {
    return product.base_price ?? product.price;
  }
}
