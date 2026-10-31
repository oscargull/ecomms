import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { CartService } from '../../../../core/services/state/cart.service';
import { AuthService } from '../../../../core/services/state/auth.service';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, TranslocoModule, HlmDropdownMenuImports],
  template: /*html*/ `
    <header class="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card px-4 text-card-foreground sm:px-6">
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          [attr.aria-label]="'nav.toggleSidebar' | transloco"
          (click)="toggleSidebar.emit()"
        >☰</button>
        <a routerLink="/home" class="text-lg font-semibold">Amazin</a>
      </div>

      <div class="flex items-center gap-1">
        <button
          type="button"
          class="relative inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          [attr.aria-label]="'nav.notifications' | transloco"
        >🔔</button>

        <a
          routerLink="/cart"
          class="relative inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          [attr.aria-label]="'nav.cart' | transloco"
        >🛒
          @if (cart.itemCount() > 0) {
            <span class="absolute -right-0.5 -top-0.5 inline-flex min-w-5 justify-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground">{{ cart.itemCount() }}</span>
          }
        </a>

        <button
          type="button"
          [hlmDropdownMenuTrigger]="profileMenu"
          class="inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          [attr.aria-label]="'nav.profile' | transloco"
        >
          👤
        </button>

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
  private readonly auth = inject(AuthService);

  protected logout(): void {
    this.auth.logout();
  }
}
