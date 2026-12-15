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
  readonly mode = signal<'buyer' | 'store'>('buyer');
  readonly isAuthenticated = computed(() => this.user() !== null);
  readonly isAdmin = computed(() => this.user()?.roles?.includes('ADMIN') ?? false);
  readonly hasStore = computed(() => this.businessId() !== null);
  readonly isGuest = computed(() => this.user() === null);
  readonly effectiveRole = computed<EffectiveRole>(() => {
    if (!this.user()) return 'GUEST';
    if (this.user()!.roles?.includes('ADMIN')) return 'ADMIN';
    return 'USER';
  });

  /**
   * Restore the session from the stored token. Returns an observable that
   * completes once the auth state is settled, so the app initializer can
   * block the router's initial navigation until guards see the real state
   * (otherwise reloading a protected route redirects to /login).
   */
  init(): Observable<void> {
    if (typeof localStorage === 'undefined') {
      // No localStorage on the server: nothing to restore.
      return of(void 0);
    }
    const token = localStorage.getItem('token');
    if (!token) {
      return of(void 0);
    }
    if (localStorage.getItem('ecomms.mode') === 'store') this.mode.set('store');

    return this.userApi.getMe().pipe(
      tap((user) => {
        this.user.set(this.mapUser(user));
      }),
      switchMap(() => this.loadBusiness()),
      catchError(() => {
        this.clearSession();
        return of(void 0);
      })
    );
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
      map(() => void 0)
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

  switchMode(mode: 'buyer' | 'store'): void {
    this.mode.set(mode);
    localStorage.setItem('ecomms.mode', mode);
    this.router.navigate([mode === 'store' ? '/my-store' : '/home']);
  }

  private clearSession(): void {
    localStorage.removeItem('token');
    this.user.set(null);
    this.businessId.set(null);
    this.cartService.clearCart();
  }

  loadBusiness(): Observable<void> {
    return this.userApi.getMyBusiness().pipe(
      tap((business) => this.businessId.set(business?.business_id ?? null)),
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
