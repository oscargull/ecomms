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
import { TooltipDirective } from '../../ui/tooltip/tooltip.directive';
import { cn } from '../../../utils/cn';

interface SidebarItem {
  labelKey: string;
  descriptionKey?: string;
  path: string;
  icon: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, TranslocoModule, TooltipDirective],
  template: /*html*/ `
    <nav [class]="containerClass()" [attr.aria-label]="'sidebar.navigation' | transloco">
      <div class="flex h-16 items-center gap-2 px-3">
        <button type="button" class="inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground" (click)="toggle.emit(!expanded())" [attr.aria-label]="(expanded() ? 'sidebar.collapse' : 'sidebar.expand') | transloco">☰</button>
        @if (isExpanded()) {
          <span class="text-lg font-semibold">Amazin</span>
        }
      </div>

      <div class="flex-1 overflow-y-auto px-2 pb-4">
        @for (section of sections; track section.titleKey) {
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
              [appTooltip]="item.labelKey | transloco"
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

  protected readonly sections = [
    {
      titleKey: 'sidebar.sections.actions',
      items: [
        { labelKey: 'sidebar.items.home', descriptionKey: 'sidebar.items.homeDesc', path: '/home', icon: '🏠' },
        { labelKey: 'sidebar.items.cart', descriptionKey: 'sidebar.items.cartDesc', path: '/cart', icon: '🛒' },
        { labelKey: 'sidebar.items.orders', descriptionKey: 'sidebar.items.ordersDesc', path: '/orders', icon: '📦' },
        { labelKey: 'sidebar.items.favorites', descriptionKey: 'sidebar.items.favoritesDesc', path: '/favorites', icon: '❤️' },
      ],
    },
    {
      titleKey: 'sidebar.sections.store',
      items: [
        { labelKey: 'sidebar.items.myStore', descriptionKey: 'sidebar.items.myStoreDesc', path: '/my-store', icon: '🏪' },
        { labelKey: 'sidebar.items.inventory', descriptionKey: 'sidebar.items.inventoryDesc', path: '/inventory', icon: '📋' },
        { labelKey: 'sidebar.items.analytics', descriptionKey: 'sidebar.items.analyticsDesc', path: '/analytics', icon: '📊' },
      ],
    },
    {
      titleKey: 'sidebar.sections.suppliers',
      items: [
        { labelKey: 'sidebar.items.suppliers', descriptionKey: 'sidebar.items.suppliersDesc', path: '/suppliers', icon: '👥' },
      ],
    },
    {
      titleKey: 'sidebar.sections.account',
      items: [
        { labelKey: 'sidebar.items.settings', descriptionKey: 'sidebar.items.settingsDesc', path: '/settings', icon: '⚙️' },
        { labelKey: 'sidebar.items.help', descriptionKey: 'sidebar.items.helpDesc', path: '/help', icon: '❓' },
      ],
    },
  ] as const;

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
}
