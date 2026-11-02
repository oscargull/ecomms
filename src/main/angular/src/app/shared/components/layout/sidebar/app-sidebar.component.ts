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
import { cn } from '../../../utils/cn';
import { AuthService } from '../../../../core/services/state/auth.service';

interface SidebarItem {
  labelKey: string;
  descriptionKey?: string;
  path: string;
  icon: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, TranslocoModule, HlmTooltipImports, HlmButtonImports],
  template: /*html*/ `
    <nav [class]="containerClass()" [attr.aria-label]="'sidebar.navigation' | transloco">
      <div class="flex h-16 items-center gap-2 px-3">
        <button type="button" class="inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground" (click)="toggle.emit(!expanded())" [attr.aria-label]="(expanded() ? 'sidebar.collapse' : 'sidebar.expand') | transloco">☰</button>
        @if (isExpanded()) {
          <span class="text-lg font-semibold">Amazin</span>
        }
      </div>

      <div class="flex-1 overflow-y-auto px-2 pb-4">
        @for (section of sections(); track section.titleKey) {
          @if (isExpanded()) {
            <p class="px-3 pb-2 pt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{{ section.titleKey | transloco }}</p>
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
              <span class="grid size-6 shrink-0 place-items-center" aria-hidden="true">{{ item.icon }}</span>
              @if (isExpanded()) {
                <span class="min-w-0">
                  <span class="block truncate text-sm font-medium">{{ item.labelKey | transloco }}</span>
                  @if (item.descriptionKey) {
                    <span class="block truncate text-xs text-muted-foreground">{{ item.descriptionKey | transloco }}</span>
                  }
                </span>
              }
            </a>
          }
        }
      </div>

      <div class="border-t border-border bg-muted p-2">
        @if (isExpanded()) {
          <div class="flex items-center gap-3 px-2 py-2">
            <span class="grid size-10 shrink-0 place-items-center rounded-lg bg-background text-2xl" aria-hidden="true">{{ auth.mode() === 'store' ? '🏪' : '🛍️' }}</span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-foreground">{{ (auth.mode() === 'store' ? 'sidebar.mode.selling' : 'sidebar.mode.buying') | transloco }}</p>
              <button hlmBtn variant="outline" size="sm" class="mt-1 w-full" (click)="switchMode()">
                {{ (auth.mode() === 'store' ? 'sidebar.mode.switchToBuyer' : 'sidebar.mode.switchToStore') | transloco }}
              </button>
            </div>
          </div>
        } @else {
          <button type="button" class="mx-auto flex size-10 items-center justify-center rounded-lg bg-background text-xl transition-colors hover:bg-accent" (click)="switchMode()" [attr.aria-label]="(auth.mode() === 'store' ? 'sidebar.mode.switchToBuyer' : 'sidebar.mode.switchToStore') | transloco">
            {{ auth.mode() === 'store' ? '🏪' : '🛍️' }}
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
      'flex h-full min-h-0 flex-col border-r border-border bg-card text-card-foreground transition-[width] duration-200',
      this.variant() === 'mobile' ? 'w-72 bg-background' : this.isExpanded() ? 'w-70' : 'w-16',
    ),
  );

  protected readonly sections = computed(() => {
    const account = {
      titleKey: 'sidebar.sections.account',
      items: [
        { labelKey: 'sidebar.items.settings', descriptionKey: 'sidebar.items.settingsDesc', path: '/settings', icon: '⚙️' },
        { labelKey: 'sidebar.items.help', descriptionKey: 'sidebar.items.helpDesc', path: '/help', icon: '❓' },
      ],
    };

    if (this.auth.mode() === 'store') {
      return [
        {
          titleKey: 'sidebar.sections.store',
          items: [
            { labelKey: 'sidebar.items.home', descriptionKey: 'sidebar.items.homeDesc', path: '/my-store', icon: '🏪' },
            { labelKey: 'sidebar.items.inventory', descriptionKey: 'sidebar.items.inventoryDesc', path: '/inventory', icon: '📋' },
            { labelKey: 'store.incomingOrders', descriptionKey: 'sidebar.items.incomingOrdersDesc', path: '/orders-incoming', icon: '🚚' },
            { labelKey: 'store.customers', descriptionKey: 'sidebar.items.customersDesc', path: '/customers', icon: '👥' },
            { labelKey: 'sidebar.items.analytics', descriptionKey: 'sidebar.items.analyticsDesc', path: '/analytics', icon: '📊' },
            { labelKey: 'sidebar.items.suppliers', descriptionKey: 'sidebar.items.suppliersDesc', path: '/suppliers', icon: '🚛' },
          ],
        },
        account,
      ];
    }

    return [
      {
        titleKey: 'sidebar.sections.actions',
        items: [
          { labelKey: 'sidebar.items.home', descriptionKey: 'sidebar.items.homeDesc', path: '/home', icon: '🏠' },
          { labelKey: 'sidebar.items.cart', descriptionKey: 'sidebar.items.cartDesc', path: '/cart', icon: '🛒' },
          { labelKey: 'sidebar.items.orders', descriptionKey: 'sidebar.items.ordersDesc', path: '/orders', icon: '📦' },
          { labelKey: 'sidebar.items.favorites', descriptionKey: 'sidebar.items.favoritesDesc', path: '/favorites', icon: '❤️' },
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
      'relative mb-1 flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground',
      this.isExpanded() ? 'w-full' : 'justify-center px-0',
      this.isActive(path) && 'bg-accent text-accent-foreground',
    );
  }

  protected navigate(): void {
    this.navigated.emit();
  }

  protected switchMode(): void {
    this.auth.switchMode(this.auth.mode() === 'store' ? 'buyer' : 'store');
  }
}
