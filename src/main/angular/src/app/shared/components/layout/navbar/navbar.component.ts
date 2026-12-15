import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { CartService } from '../../../../core/services/state/cart.service';
import { AuthService } from '../../../../core/services/state/auth.service';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { LucideBell, LucideMenu, LucideShoppingCart, LucideUser } from '@lucide/angular';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, TranslocoModule, HlmDropdownMenuImports, LucideBell, LucideMenu, LucideShoppingCart, LucideUser],
  template: /*html*/ `
    <header class="flex h-16 shrink-0 items-center justify-between border-b-2 border-border bg-background px-4 text-foreground sm:px-5">
      <!-- The sidebar carries the toggle and wordmark from md up (main-layout's 768px breakpoint). -->
      <div class="flex items-center gap-3 md:invisible">
        <button
          type="button"
          [class]="iconButton"
          [attr.aria-label]="'nav.toggleSidebar' | transloco"
          (click)="toggleSidebar.emit()"
        ><svg lucideMenu [size]="18" aria-hidden="true"></svg></button>
        <a routerLink="/home" class="flex items-center gap-2 font-display text-base font-bold tracking-wide">
          <span class="size-3 border-2 border-border bg-signal" aria-hidden="true"></span>E-COMMS
        </a>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          [class]="iconButton"
          [attr.aria-label]="'nav.notifications' | transloco"
        ><svg lucideBell [size]="17" aria-hidden="true"></svg></button>

        <a
          routerLink="/cart"
          [class]="iconButton"
          [attr.aria-label]="'nav.cart' | transloco"
        ><svg lucideShoppingCart [size]="17" aria-hidden="true"></svg>
          @if (cart.itemCount() > 0) {
            <span class="absolute -right-2 -top-2 inline-flex min-w-5 justify-center border-2 border-border bg-signal px-1 font-mono text-[11px] font-bold leading-4 text-signal-foreground">{{ cart.itemCount() }}</span>
          }
        </a>

        <button
          type="button"
          [hlmDropdownMenuTrigger]="profileMenu"
          class="inline-flex size-10 items-center justify-center border-2 border-primary bg-primary text-primary-foreground transition-opacity hover:opacity-85"
          [attr.aria-label]="'nav.profile' | transloco"
        ><svg lucideUser [size]="17" aria-hidden="true"></svg></button>

        <ng-template #profileMenu>
          <div hlmDropdownMenu>
            <a routerLink="/home" hlmDropdownMenuItem>Panel</a>
            <a routerLink="/settings" hlmDropdownMenuItem>Settings</a>
            <button type="button" hlmDropdownMenuItem (triggered)="logout()">Log out</button>
          </div>
        </ng-template>
      </div>
    </header>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarComponent {
  readonly toggleSidebar = output<void>();
  protected readonly cart = inject(CartService);
  protected readonly iconButton =
    'relative inline-flex size-10 items-center justify-center border-2 border-border transition-colors hover:bg-accent';
  private readonly auth = inject(AuthService);

  protected logout(): void {
    this.auth.logout();
  }
}
