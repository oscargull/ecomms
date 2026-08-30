import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';

/**
 * Public layout for guest browsing with top navigation
 */
@Component({
  selector: 'app-guest-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  template: `
    <div class="guest-layout">
      <header class="guest-header">
        <nav>
          <!-- Logo, search, login/register links -->
        </nav>
      </header>
      <main class="guest-content">
        <router-outlet></router-outlet>
      </main>
      <footer class="guest-footer">
        <!-- Public footer -->
      </footer>
    </div>
  `,
  styles: [`
    .guest-layout {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .guest-header {
      background: white;
      border-bottom: 1px solid #e0e0e0;
      padding: 16px 24px;
    }
    .guest-content {
      flex: 1;
      padding: 24px;
    }
    .guest-footer {
      background: #1a1a2e;
      color: white;
      padding: 40px 24px;
    }
  `]
})
export class GuestLayoutComponent {}
