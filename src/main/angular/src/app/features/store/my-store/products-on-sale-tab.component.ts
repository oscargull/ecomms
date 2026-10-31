import { ChangeDetectionStrategy, Component, inject, input, OnInit, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { BusinessApiService, InventoryItem } from '../../../core/services/api/business-api.service';

interface OfferState {
  onOffer: boolean;
  discountedPrice: number;
}

@Component({
  selector: 'app-products-on-sale-tab',
  imports: [
    TranslocoModule,
    DecimalPipe,
    HlmBadgeImports,
    HlmButtonImports,
    HlmDialogImports,
    HlmInputImports,
    HlmLabelImports,
  ],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-semibold text-foreground">{{ t('store.products.title') }}</h3>
          <button hlmBtn size="sm" (click)="openAdd()">{{ t('store.products.addFromInventory') }}</button>
        </div>

        @if (onSale().length) {
          <ul class="space-y-2">
            @for (p of onSale(); track p.product_id) {
              <li class="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                @if (p.imageUrl) {
                  <img [src]="p.imageUrl" alt="" class="size-10 shrink-0 rounded-md object-cover" />
                }
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-medium text-foreground">{{ p.title }}</p>
                  @if (p.category) {
                    <span hlmBadge variant="secondary" class="mt-1">{{ p.category }}</span>
                  }
                </div>
                <div class="text-right text-sm font-semibold text-foreground">
                  {{ p.price ?? 0 | number : '1.2-2' }} €
                </div>
                <div class="flex items-center gap-2">
                  <input
                    hlmInput
                    type="number"
                    min="0"
                    step="0.01"
                    class="w-20"
                    [value]="offerOf(p).discountedPrice"
                    (change)="setDiscounted(p, $any($event.target).value)"
                    [attr.aria-label]="t('store.products.offerPrice')"
                  />
                  <button hlmBtn size="sm" variant="outline" (click)="toggleOffer(p)">
                    {{ offerOf(p).onOffer ? t('store.products.onOffer') : t('store.products.offer') }}
                  </button>
                  <button hlmBtn size="sm" variant="outline" (click)="remove(p)">
                    {{ t('store.products.remove') }}
                  </button>
                </div>
              </li>
            }
          </ul>
        } @else {
          <p class="text-sm text-muted-foreground">{{ t('store.products.empty') }}</p>
        }
      </div>

      <hlm-dialog [state]="addOpen() ? 'open' : 'closed'" (closed)="addOpen.set(false)">
        <hlm-dialog-content *hlmDialogPortal="let ctx" class="sm:max-w-[40rem]">
          <hlm-dialog-header>
            <h3 hlmDialogTitle>{{ t('store.products.addFromInventory') }}</h3>
          </hlm-dialog-header>
          <div class="max-h-80 overflow-y-auto">
            @if (inventory().length) {
              <ul class="space-y-2">
                @for (p of inventory(); track p.product_id) {
                  <li class="flex items-center gap-3 rounded-lg border border-border p-2">
                    <input
                      type="checkbox"
                      class="size-4"
                      [checked]="selection()[p.product_id!]?.selected"
                      (change)="toggleSelect(p)"
                    />
                    <div class="min-w-0 flex-1">
                      <p class="truncate text-sm text-foreground">{{ p.title }}</p>
                      @if (p.category) {
                        <span class="text-xs text-muted-foreground">{{ p.category }}</span>
                      }
                    </div>
                    <label hlmLabel class="sr-only">{{ t('store.products.salePrice') }}</label>
                    <input
                      hlmInput
                      type="number"
                      min="0"
                      step="0.01"
                      class="w-24"
                      [value]="selection()[p.product_id!]?.salePrice"
                      (change)="setSalePrice(p, $any($event.target).value)"
                    />
                  </li>
                }
              </ul>
            } @else {
              <p class="p-4 text-sm text-muted-foreground">{{ t('store.products.inventoryEmpty') }}</p>
            }
          </div>
          <hlm-dialog-footer>
            <button hlmBtn variant="outline" (click)="addOpen.set(false)">{{ t('common.cancel') }}</button>
            <button hlmBtn [disabled]="saving()" (click)="applySale()">{{ t('store.products.applySale') }}</button>
          </hlm-dialog-footer>
        </hlm-dialog-content>
      </hlm-dialog>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsOnSaleTabComponent implements OnInit {
  readonly businessId = input.required<number>();

  protected readonly onSale = signal<InventoryItem[]>([]);
  protected readonly inventory = signal<InventoryItem[]>([]);
  protected readonly addOpen = signal(false);
  protected readonly saving = signal(false);
  // offer/price are not returned by GET inventory endpoints, so this is local + fire-and-forget (matches React).
  protected readonly offers = signal<Record<number, OfferState>>({});
  protected readonly selection = signal<Record<number, { selected: boolean; salePrice: number }>>({});

  private readonly businessApi = inject(BusinessApiService);

  ngOnInit(): void {
    this.businessApi.getInventoryOnSale(this.businessId()).subscribe(list => this.onSale.set(list || []));
  }

  protected offerOf(p: InventoryItem): OfferState {
    return this.offers()[p.product_id!] ?? { onOffer: false, discountedPrice: p.price ?? 0 };
  }

  protected setDiscounted(p: InventoryItem, value: string): void {
    const id = p.product_id!;
    this.offers.update(m => ({ ...m, [id]: { ...this.offerOf(p), discountedPrice: Number(value) || 0 } }));
  }

  protected toggleOffer(p: InventoryItem): void {
    const id = p.product_id!;
    const cur = this.offerOf(p);
    const next = !cur.onOffer;
    this.businessApi.setProductOnOffer(this.businessId(), id, next, cur.discountedPrice).subscribe({
      next: () => this.offers.update(m => ({ ...m, [id]: { onOffer: next, discountedPrice: cur.discountedPrice } })),
    });
  }

  protected remove(p: InventoryItem): void {
    this.businessApi.removeProductFromSale(this.businessId(), p.product_id!).subscribe(() => {
      this.onSale.update(list => list.filter(x => x.product_id !== p.product_id));
    });
  }

  protected openAdd(): void {
    this.addOpen.set(true);
    this.businessApi.getInventory(this.businessId()).subscribe(list => {
      const inventory = list || [];
      this.inventory.set(inventory);
      this.selection.set(
        Object.fromEntries(
          inventory.map(p => [p.product_id!, { selected: false, salePrice: p.price ?? 0 }]),
        ),
      );
    });
  }

  protected toggleSelect(p: InventoryItem): void {
    this.selection.update(m => {
      const cur = m[p.product_id!] ?? { selected: false, salePrice: p.price ?? 0 };
      return { ...m, [p.product_id!]: { ...cur, selected: !cur.selected } };
    });
  }

  protected setSalePrice(p: InventoryItem, value: string): void {
    this.selection.update(m => {
      const cur = m[p.product_id!] ?? { selected: true, salePrice: p.price ?? 0 };
      return { ...m, [p.product_id!]: { ...cur, salePrice: Number(value) || 0 } };
    });
  }

  protected applySale(): void {
    const items = Object.entries(this.selection())
      .filter(([, v]) => v.selected)
      .map(([productId, v]) => ({ productId: Number(productId), salePrice: v.salePrice }));
    if (!items.length) return;
    this.saving.set(true);
    this.businessApi.setProductsOnSale(this.businessId(), items).subscribe({
      next: () => {
        this.saving.set(false);
        this.addOpen.set(false);
        this.businessApi.getInventoryOnSale(this.businessId()).subscribe(list => this.onSale.set(list || []));
      },
      error: () => this.saving.set(false),
    });
  }
}
