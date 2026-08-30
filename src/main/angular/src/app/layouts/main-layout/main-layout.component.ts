import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Inject,
  PLATFORM_ID,
  effect,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AppSidebarComponent } from '../../shared/components/layout/sidebar/app-sidebar.component';
import { NavbarComponent } from '../../shared/components/layout/navbar/navbar.component';
import { SheetComponent } from '../../shared/components/ui/sheet/sheet.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, AppSidebarComponent, NavbarComponent, SheetComponent],
  template: /*html*/ `
    <div class="flex h-dvh overflow-hidden bg-background">
      @if (!isMobile()) {
        <app-sidebar [expanded]="sidebarOpen()" (toggle)="sidebarOpen.set(!$event)" />
      }

      <div class="flex min-w-0 flex-1 flex-col">
        <app-navbar (toggleSidebar)="toggleSidebar()" />
        <main class="min-h-0 flex-1 overflow-y-auto">
          <router-outlet />
        </main>
      </div>
    </div>

    @if (isMobile() && sidebarOpen()) {
      <app-sheet [open]="sidebarOpen()" [ariaLabel]="'sidebar.navigation'" (closed)="sidebarOpen.set(false)">
        <app-sidebar variant="mobile" [expanded]="true" (toggle)="sidebarOpen.set(false)" (navigated)="sidebarOpen.set(false)" />
      </app-sheet>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayoutComponent {
  protected readonly sidebarOpen = signal(false);
  protected readonly isMobile = signal(true);
  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    breakpointObserver: BreakpointObserver,
    destroyRef: DestroyRef,
  ) {
    this.isBrowser = isPlatformBrowser(platformId);

    if (this.isBrowser) {
      const stored = localStorage.getItem('amazin.sidebar.expanded');
      if (stored !== null) this.sidebarOpen.set(stored === 'true');
      this.isMobile.set(window.innerWidth < 768);

      breakpointObserver
        .observe('(max-width: 767px)')
        .pipe(takeUntilDestroyed(destroyRef))
        .subscribe((state: BreakpointState) => this.isMobile.set(state.matches));

      effect(() => {
        if (!this.isMobile()) localStorage.setItem('amazin.sidebar.expanded', String(this.sidebarOpen()));
      });
    }
  }

  protected toggleSidebar(): void {
    this.sidebarOpen.update(open => !open);
  }
}
