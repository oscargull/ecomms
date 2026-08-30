import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';

/**
 * Main authenticated user layout with navigation sidebar
 */
@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  template: `
    <div class="main-layout">
      <aside class="sidebar">
        <nav>
          <!-- User navigation: Store, Orders, Favorites, etc. -->
        </nav>
      </aside>
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .main-layout {
      display: flex;
      min-height: 100vh;
    }
    .sidebar {
      width: 260px;
      background: #1a1a2e;
      color: white;
      padding: 20px;
    }
    .main-content {
      flex: 1;
      padding: 24px;
      background: #f5f5f5;
    }
  `]
})
export class MainLayoutComponent {}
