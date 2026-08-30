import { Component, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { Business } from '../../../../core/services/api/business-api.service';
import { BusinessCardComponent } from '../../../../shared/components/cards/business-card/business-card.component';

@Component({
  selector: 'app-browse-sidebar',
  standalone: true,
  imports: [BusinessCardComponent],
  changeDetection: ChangeDetectionStrategy.Default,
  template: /*html*/ `
    <!-- Hamburger toggle button -->
    <button
      (click)="toggle.emit(isOpen())"
      class="fixed left-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card shadow-lg transition-colors hover:bg-accent"
      [class.left-72]="isOpen()"
      [class.left-4]="!isOpen()"
    >
      <span class="text-lg">{{ isOpen() ? '✕' : '☰' }}</span>
    </button>

    <!-- Sidebar panel -->
    <div
      class="fixed left-0 top-0 z-20 flex h-full w-[320px] flex-col border-r border-border bg-card shadow-xl transition-transform duration-300"
      [class.-translate-x-full]="!isOpen()"
      [class.translate-x-0]="isOpen()"
    >
      <!-- Header area with padding for hamburger -->
      <div class="p-4 pt-16">
        <!-- Search input -->
        <div class="relative mb-4">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">🔍</span>
          <input
            type="text"
            class="w-full rounded-lg border border-border bg-background py-2 pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            [placeholder]="'Search stores...'"
            [value]="searchTerm()"
            (input)="searchTerm.set($any($event.target).value)"
          />
        </div>

        <!-- Tabs -->
        <div class="mb-4 flex rounded-lg border border-border bg-muted p-1">
          <button
            (click)="activeTab.set('stores')"
            class="flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
            [class.bg-card]="activeTab() === 'stores'"
            [class.shadow-sm]="activeTab() === 'stores'"
            [class.text-card-foreground]="activeTab() === 'stores'"
            [class.text-muted-foreground]="activeTab() !== 'stores'"
          >
            Stores
          </button>
          <button
            (click)="activeTab.set('products')"
            class="flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
            [class.bg-card]="activeTab() === 'products'"
            [class.shadow-sm]="activeTab() === 'products'"
            [class.text-card-foreground]="activeTab() === 'products'"
            [class.text-muted-foreground]="activeTab() !== 'products'"
          >
            Products
          </button>
        </div>
      </div>

      <!-- Tab content -->
      <div class="flex-1 overflow-y-auto px-4 pb-4">
        @if (activeTab() === 'stores') {
          @if (filteredBusinesses().length === 0) {
            <div class="py-8 text-center text-sm text-muted-foreground">
              <p class="text-2xl">🏪</p>
              <p class="mt-2">No stores found nearby</p>
            </div>
          } @else {
            <div class="space-y-3">
              @for (business of filteredBusinesses(); track business.business_id) {
                <app-business-card
                  [business]="business"
                  (select)="storeSelected.emit($event)"
                />
              }
            </div>
          }
        } @else {
          <div class="py-8 text-center text-sm text-muted-foreground">
            <p class="text-2xl">📦</p>
            <p class="mt-2">Product catalog coming soon</p>
          </div>
        }
      </div>

      <!-- Footer: deliveries toggle -->
      <div class="border-t border-border px-4 py-3">
        <label class="flex cursor-pointer items-center gap-3">
          <span class="text-sm text-muted-foreground">🚚 Show active deliveries</span>
          <button
            (click)="deliveriesVisible.emit(!deliveriesEnabled())"
            class="relative inline-flex h-5 w-9 items-center rounded-full transition-colors"
            [class.bg-primary]="deliveriesEnabled()"
            [class.bg-muted]="!deliveriesEnabled()"
          >
            <span
              class="inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform"
              [class.translate-x-4.5]="deliveriesEnabled()"
              [class.translate-x-0.5]="!deliveriesEnabled()"
            ></span>
          </button>
        </label>
      </div>
    </div>
  `,
})
export class SidebarComponent {
  businesses = input.required<Business[]>();
  isOpen = input(true);
  deliveriesEnabled = input(false);

  toggle = output<boolean>();
  deliveriesVisible = output<boolean>();
  storeSelected = output<Business>();

  searchTerm = signal('');
  activeTab = signal<'stores' | 'products'>('stores');

  filteredBusinesses = () => {
    const search = this.searchTerm().toLowerCase();
    const list = this.businesses();
    if (!search) return list;
    return list.filter(b =>
      (b.name || '').toLowerCase().includes(search) ||
      (b.type || '').toLowerCase().includes(search) ||
      (b.address || '').toLowerCase().includes(search)
    );
  };
}
