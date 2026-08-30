import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangToggleComponent } from '../lang-toggle/lang-toggle.component';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';

@Component({
  selector: 'app-floating-toolbar',
  standalone: true,
  imports: [RouterLink, LangToggleComponent, ThemeToggleComponent],
  template: /*html*/ `
    @if (showHome()) {
      <a
        routerLink="/"
        class="fixed left-4 top-4 z-50 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        aria-label="Home"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/>
          <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
        </svg>
      </a>
    }
    <div class="fixed right-4 top-4 z-50 flex items-center gap-2">
      <app-lang-toggle />
      <app-theme-toggle />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FloatingToolbarComponent {
  showHome = input(false);
}
