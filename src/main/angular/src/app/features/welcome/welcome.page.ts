import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Public landing/home page
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="home-page">
      <section class="hero">
        <h1>Welcome to Amazin</h1>
        <p>Buy and sell from your local community</p>
      </section>
      <section class="featured">
        <!-- Featured stores/products -->
      </section>
    </div>
  `,
  styles: [`
    .hero {
      text-align: center;
      padding: 60px 20px;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
      color: white;
      border-radius: 12px;
      margin-bottom: 40px;
    }
    .hero h1 {
      font-size: 48px;
      margin: 0 0 16px;
    }
    .featured {
      padding: 20px 0;
    }
  `]
})
export class WelcomePage { }
