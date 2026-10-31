import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { AuthService } from '../../../core/services/state/auth.service';
import { BusinessApiService, InventoryItem } from '../../../core/services/api/business-api.service';

@Component({
  selector: 'app-inventory',
  imports: [TranslocoModule, DecimalPipe, HlmBadgeImports],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <section class="p-6">
        <h2 class="mb-6 text-2xl font-bold text-foreground">{{ t('store.inventory') }}</h2>

        @if (items().length) {
          <ul class="space-y-2">
            @for (p of items(); track p.product_id ?? p.code) {
              <li class="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                @if (p.imageUrl) {
                  <img [src]="p.imageUrl" alt="" class="size-12 shrink-0 rounded-md object-cover" />
                } @else {
                  <div class="flex size-12 shrink-0 items-center justify-center rounded-md bg-muted text-xs text-muted-foreground">—</div>
                }
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-medium text-foreground">{{ p.title }}</p>
                  <p class="truncate text-xs text-muted-foreground">
                    {{ p.code || '—' }}@if (p.brand) { · {{ p.brand }} }
                  </p>
                </div>
                @if (p.category) {
                  <span hlmBadge variant="secondary" class="hidden sm:inline-flex">{{ p.category }}</span>
                }
                <div class="shrink-0 text-right text-sm font-semibold text-foreground">
                  {{ p.price ?? 0 | number : '1.2-2' }} €
                </div>
              </li>
            }
          </ul>
        } @else {
          <p class="text-sm text-muted-foreground">{{ t('store.inventoryEmpty') }}</p>
        }
      </section>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InventoryComponent implements OnInit {
  protected readonly items = signal<InventoryItem[]>([]);

  private readonly auth = inject(AuthService);
  private readonly businessApi = inject(BusinessApiService);

  ngOnInit(): void {
    const businessId = this.auth.businessId();
    if (!businessId) return;
    this.businessApi.getInventory(Number(businessId)).subscribe(list => this.items.set(list || []));
  }
}
