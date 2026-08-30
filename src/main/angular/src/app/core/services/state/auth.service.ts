import { Injectable, signal, computed, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { switchMap, tap, map, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { UserApiService, User, RegisterData, AuthStatus } from '../api/user-api.service';
import { CartService } from './cart.service';

export type EffectiveRole = 'GUEST' | 'USER' | 'ADMIN';

/**
 * Auth service with Angular signals for reactive state.
 * Supports 3 effective roles: GUEST (unauthenticated), USER, ADMIN.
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
  readonly businessId = signal<string | null>(null);
  readonly isAuthenticated = computed(() => this.user() !== null);
  readonly isAdmin = computed(() => this.user()?.roles?.includes('ADMIN') ?? false);
  readonly hasStore = computed(() => this.businessId() !== null);
  readonly isGuest = computed(() => this.user() === null);
  readonly effectiveRole = computed<EffectiveRole>(() => {
    if (!this.user()) return 'GUEST';
    if (this.user()!.roles?.includes('ADMIN')) return 'ADMIN';
    return 'USER';
  });

  // Check auth on app startup
  init(): void {
    const token = localStorage.getItem('token');
    if (token) {
      this.userApi.getMe().subscribe({
        next: (user) => {
          this.user.set(this.mapUser(user));
          this.loadBusiness();
        },
        error: () => this.clearSession()
      });
    }
  }

  login(username: string, password: string): Observable<void> {
    return this.userApi.login(username, password).pipe(
      switchMap((response) => {
        localStorage.setItem('token', response.token);
        return this.userApi.getMe();
      }),
      switchMap((user) => {
        this.user.set(this.mapUser(user));
        return this.loadBusiness();
      }),
      map(() => void 0),
      catchError((err) => {
        this.clearSession();
        throw err;
      })
    );
  }

  register(data: RegisterData): Observable<void> {
    return this.userApi.register(data).pipe(
      switchMap(() => this.userApi.login(data.username, data.password)),
      tap((response) => localStorage.setItem('token', response.token)),
      switchMap(() => this.userApi.getMe()),
      switchMap((user) => {
        this.user.set(this.mapUser(user));
        return this.loadBusiness();
      }),
      map(() => void 0),
      catchError((err) => {
        this.clearSession();
        throw err;
      })
    );
  }

  logout(): void {
    this.clearSession();
    this.router.navigate(['/login']);
  }

  private clearSession(): void {
    localStorage.removeItem('token');
    this.user.set(null);
    this.businessId.set(null);
    this.cartService.clearCart();
  }

  private loadBusiness(): Observable<void> {
    return this.userApi.getMyBusiness().pipe(
      tap((business) => this.businessId.set(business.business_id)),
      catchError(() => {
        this.businessId.set(null);
        return of(undefined);
      }),
      map(() => void 0)
    );
  }

  /** Map backend DTO fields to our User interface */
  private mapUser(raw: any): User {
    return {
      user_id: raw.user_id,
      username: raw.username,
      email: raw.email,
      name: raw.name,
      roles: raw.roles ?? []
    };
  }
}
