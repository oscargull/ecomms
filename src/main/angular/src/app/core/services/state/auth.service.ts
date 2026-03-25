import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { UserApiService, User } from '../api/user-api.service';
import { CartService } from './cart.service';

/**
 * Auth service with Angular signals for reactive state
 * Replaces React AuthContext
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userApi = inject(UserApiService);
  private cartService = inject(CartService);
  private router = inject(Router);

  // State signals
  readonly user = signal<User | null>(null);
  readonly isAuthenticated = computed(() => this.user() !== null);
  readonly isAdmin = computed(() => this.user()?.roles?.includes('ADMIN') ?? false);
  readonly hasStore = computed(() => !!this.user()?.negocioId);

  // Check auth on app startup
  init(): void {
    const token = localStorage.getItem('token');
    if (token) {
      this.userApi.getMe().subscribe({
        next: (user) => this.user.set(user),
        error: () => this.logout()
      });
    }
  }

  login(username: string, password: string): void {
    this.userApi.login(username, password).subscribe({
      next: (response) => {
        localStorage.setItem('token', response.token);
        this.userApi.getMe().subscribe({
          next: (user) => {
            this.user.set(user);
            this.router.navigate(['/home']);
          },
          error: () => this.logout()
        });
      },
      error: (err) => {
        console.error('Login failed:', err);
      }
    });
  }

  logout(): void {
    localStorage.removeItem('token');
    this.user.set(null);
    this.cartService.clearCart();
    this.router.navigate(['/login']);
  }
}
