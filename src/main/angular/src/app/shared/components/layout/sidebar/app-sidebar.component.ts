import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { TranslocoModule } from '@jsverse/transloco';
import { HlmTooltipImports } from '@spartan-ng/helm/tooltip';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import {
  LucideChartColumn,
  LucideCircleHelp,
  LucideClipboardList,
  LucideDynamicIcon,
  LucideHeart,
  LucideHouse,
  LucidePackage,
  LucidePanelLeft,
  LucideSettings,
  LucideShoppingCart,
  LucideStore,
  LucideTruck,
  LucideUsers,
  LucideWarehouse,
} from '@lucide/angular';
import { cn } from '../../../utils/cn';
import { AuthService } from '../../../../core/services/state/auth.service';

interface SidebarItem {
  labelKey: string;
  descriptionKey?: string;
  path: string;
  icon: LucideIconInput;
}

// @lucide/angular doesn't export its icon type; take it from the dynamic icon's input.
type LucideIconInput = NonNullable<ReturnType<LucideDynamicIcon['lucideIcon']>>;

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, TranslocoModule, HlmTooltipImports, HlmButtonImports, LucideDynamicIcon, LucidePanelLeft],
  template: /*html*/ `
    <nav [class]="containerClass()" [attr.aria-label]="'sidebar.navigation' | transloco">
      <div class="flex h-16 shrink-0 items-center gap-3 border-b-2 border-sidebar-border px-3">
        <button type="button" class="inline-flex size-10 shrink-0 items-center justify-center transition-colors hover:bg-sidebar-accent" (click)="toggle.emit(!expanded())" [attr.aria-label]="(expanded() ? 'sidebar.collapse' : 'sidebar.expand') | transloco">
          <svg lucidePanelLeft [size]="18" aria-hidden="true"></svg>
        </button>
        @if (isExpanded()) {
          <span class="flex items-center gap-2">
            <span class="size-3 border-2 border-sidebar-border bg-signal" aria-hidden="true"></span>
            <span class="font-display text-base font-bold tracking-wide">E-COMMS</span>
          </span>
        }
      </div>

      <div class="flex-1 overflow-y-auto px-2 pb-4">
        @for (section of sections(); track section.titleKey) {
          @if (isExpanded()) {
            <p class="px-2 pb-2 pt-5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">{{ section.titleKey | transloco }}</p>
          } @else {
            <div class="my-3 border-t border-border"></div>
          }

          @for (item of section.items; track item.path) {
            <a
              [routerLink]="item.path"
              (click)="navigate()"
              [class]="itemClass(item.path)"
              [attr.aria-current]="isActive(item.path) ? 'page' : null"
              [hlmTooltip]="item.labelKey | transloco"
              [tooltipDisabled]="isExpanded()"
            >
              <span [class]="iconTileClass(item.path)" aria-hidden="true"><svg [lucideIcon]="item.icon" [size]="15" [strokeWidth]="2.25"></svg></span>
              @if (isExpanded()) {
                <span class="min-w-0">
                  <span class="block truncate text-sm font-semibold">{{ item.labelKey | transloco }}</span>
                  @if (item.descriptionKey) {
                    <span [class]="isActive(item.path) ? 'block truncate text-xs text-sidebar-primary-foreground/70' : 'block truncate text-xs text-muted-foreground'">{{ item.descriptionKey | transloco }}</span>
                  }
                </span>
              }
            </a>
          }
        }
      </div>

      <div class="shrink-0 border-t-2 border-sidebar-border p-3">
        @if (isExpanded()) {
          <p class="pb-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">{{ 'sidebar.mode.label' | transloco }}</p>
          <div class="grid grid-cols-2 border-2 border-sidebar-border" role="group" [attr.aria-label]="'sidebar.mode.label' | transloco">
            <button type="button" [class]="modeClass('buyer')" [attr.aria-pressed]="auth.mode() !== 'store'" (click)="setMode('buyer')">{{ 'sidebar.mode.buying' | transloco }}</button>
            <button type="button" [class]="modeClass('store')" class="border-l-2 border-sidebar-border" [attr.aria-pressed]="auth.mode() === 'store'" (click)="setMode('store')">{{ 'sidebar.mode.selling' | transloco }}</button>
          </div>
        } @else {
          <button type="button" class="mx-auto flex size-10 items-center justify-center border-2 border-sidebar-border transition-colors hover:bg-sidebar-accent" (click)="switchMode()" [attr.aria-label]="(auth.mode() === 'store' ? 'sidebar.mode.switchToBuyer' : 'sidebar.mode.switchToStore') | transloco">
            <svg [lucideIcon]="auth.mode() === 'store' ? storeIcon : cartIcon" [size]="16" aria-hidden="true"></svg>
          </button>
        }
      </div>
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppSidebarComponent {
  readonly expanded = input(true);
  readonly variant = input<'desktop' | 'mobile'>('desktop');
  readonly toggle = output<boolean>();
  readonly navigated = output<void>();

  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);
  private readonly currentUrl = toSignal(
    this.router.events.pipe(filter(event => event instanceof NavigationEnd), map(() => this.router.url)),
    { initialValue: this.router.url },
  );

  protected readonly isExpanded = computed(() => this.variant() === 'mobile' || this.expanded());
  protected readonly containerClass = computed(() =>
    cn(
      'flex h-full min-h-0 flex-col border-r-2 border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200',
      this.variant() === 'mobile' ? 'w-72' : this.isExpanded() ? 'w-70' : 'w-16',
    ),
  );

  protected readonly storeIcon = LucideStore;
  protected readonly cartIcon = LucideShoppingCart;

  protected readonly sections = computed((): { titleKey: string; items: SidebarItem[] }[] => {
    const account = {
      titleKey: 'sidebar.sections.account',
      items: [
        { labelKey: 'sidebar.items.settings', descriptionKey: 'sidebar.items.settingsDesc', path: '/settings', icon: LucideSettings },
        { labelKey: 'sidebar.items.help', descriptionKey: 'sidebar.items.helpDesc', path: '/help', icon: LucideCircleHelp },
      ],
    };

    if (this.auth.mode() === 'store') {
      return [
        {
          titleKey: 'sidebar.sections.store',
          items: [
            { labelKey: 'sidebar.items.home', descriptionKey: 'sidebar.items.homeDesc', path: '/my-store', icon: LucideStore },
            { labelKey: 'sidebar.items.inventory', descriptionKey: 'sidebar.items.inventoryDesc', path: '/inventory', icon: LucideClipboardList },
            { labelKey: 'store.incomingOrders', descriptionKey: 'sidebar.items.incomingOrdersDesc', path: '/orders-incoming', icon: LucideTruck },
            { labelKey: 'store.customers', descriptionKey: 'sidebar.items.customersDesc', path: '/customers', icon: LucideUsers },
            { labelKey: 'sidebar.items.analytics', descriptionKey: 'sidebar.items.analyticsDesc', path: '/analytics', icon: LucideChartColumn },
            { labelKey: 'sidebar.items.suppliers', descriptionKey: 'sidebar.items.suppliersDesc', path: '/suppliers', icon: LucideWarehouse },
          ],
        },
        account,
      ];
    }

    return [
      {
        titleKey: 'sidebar.sections.actions',
        items: [
          { labelKey: 'sidebar.items.home', descriptionKey: 'sidebar.items.homeDesc', path: '/home', icon: LucideHouse },
          { labelKey: 'sidebar.items.cart', descriptionKey: 'sidebar.items.cartDesc', path: '/cart', icon: LucideShoppingCart },
          { labelKey: 'sidebar.items.orders', descriptionKey: 'sidebar.items.ordersDesc', path: '/orders', icon: LucidePackage },
          { labelKey: 'sidebar.items.favorites', descriptionKey: 'sidebar.items.favoritesDesc', path: '/favorites', icon: LucideHeart },
        ],
      },
      account,
    ];
  });

  protected isActive(path: string): boolean {
    return this.currentUrl() === path;
  }

  protected itemClass(path: string): string {
    return cn(
      'relative mb-1 flex min-h-11 items-center gap-3 px-2 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent',
      this.isExpanded() ? 'w-full' : 'justify-center px-0',
      this.isActive(path) && 'bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary',
    );
  }

  protected iconTileClass(path: string): string {
    return cn(
      'grid size-7 shrink-0 place-items-center border-2',
      this.isActive(path) ? 'border-signal bg-signal text-signal-foreground' : 'border-sidebar-border',
    );
  }

  protected modeClass(mode: 'buyer' | 'store'): string {
    const active = (this.auth.mode() === 'store') === (mode === 'store');
    return cn(
      'min-h-10 text-sm font-semibold transition-colors',
      active ? 'bg-sidebar-primary text-sidebar-primary-foreground' : 'hover:bg-sidebar-accent',
    );
  }

  protected setMode(mode: 'buyer' | 'store'): void {
    if ((this.auth.mode() === 'store') !== (mode === 'store')) this.auth.switchMode(mode);
  }

  protected navigate(): void {
    this.navigated.emit();
  }

  protected switchMode(): void {
    this.auth.switchMode(this.auth.mode() === 'store' ? 'buyer' : 'store');
  }
}
