import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/state/auth.service';

/**
 * User login page
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h2>Iniciar Sesión</h2>
        <p class="subtitle">Accede a tu cuenta de Amazin</p>

        <form class="auth-form" [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          @if (error) {
            <div class="alert alert-danger" role="alert">{{ error }}</div>
          }

          <div class="mb-3">
            <label for="username" class="form-label">Nombre de usuario o Email</label>
            <input
              formControlName="username"
              type="text"
              id="username"
              class="form-control"
              placeholder="Ingresa tu nombre de usuario o email"
              [disabled]="loading"
            />
          </div>

          <div class="mb-3">
            <label for="password" class="form-label">Contraseña</label>
            <input
              formControlName="password"
              type="password"
              id="password"
              class="form-control"
              placeholder="Ingresa tu contraseña"
              [disabled]="loading"
            />
          </div>

          <button type="submit" class="btn btn-primary w-100" [disabled]="loginForm.invalid || loading">
            @if (loading) {
              <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              Iniciando sesión...
            } @else {
              Iniciar Sesión
            }
          </button>

          <div class="auth-link">
            <p class="mb-2">¿No tienes cuenta? <a routerLink="/register">Regístrate aquí</a></p>
            <p class="mb-0"><a class="text-muted">¿Olvidaste tu contraseña?</a></p>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 80vh;
      padding: 2rem;
    }
    .auth-card {
      background: #fff;
      border-radius: 12px;
      padding: 2.5rem;
      width: 100%;
      max-width: 420px;
      box-shadow: 0 4px 24px rgba(0,0,0,0.08);
    }
    h2 {
      margin: 0 0 4px;
      color: #1a1a2e;
      text-align: center;
    }
    .subtitle {
      text-align: center;
      color: #666;
      margin-bottom: 24px;
    }
    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .mb-3 { margin-bottom: 1rem; }
    .form-label {
      display: block;
      margin-bottom: 4px;
      font-weight: 500;
      font-size: 14px;
      color: #333;
    }
    .form-control {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #ddd;
      border-radius: 8px;
      font-size: 15px;
      box-sizing: border-box;
      &:focus { outline: none; border-color: #6c63ff; box-shadow: 0 0 0 3px rgba(108,99,255,0.15); }
      &:disabled { opacity: 0.6; }
    }
    .alert-danger {
      background: #fef2f2;
      color: #d32f2f;
      padding: 10px 14px;
      border-radius: 8px;
      font-size: 14px;
      margin-bottom: 12px;
    }
    .btn-primary {
      background: #6c63ff;
      color: #fff;
      border: none;
      padding: 12px;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s;
      &:hover:not(:disabled) { background: #5a52e0; }
      &:disabled { opacity: 0.6; cursor: not-allowed; }
    }
    .w-100 { width: 100%; }
    .auth-link {
      text-align: center;
      margin-top: 20px;
      font-size: 14px;
      color: #666;
    }
    .auth-link a { color: #6c63ff; text-decoration: none; }
    .auth-link a:hover { text-decoration: underline; }
    .text-muted { color: #999; font-size: 13px; cursor: pointer; }
    .spinner-border-sm {
      display: inline-block;
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255,255,255,0.3);
      border-top-color: #fff;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .me-2 { margin-right: 8px; }
  `]
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  loginForm = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required]
  });

  loading = false;
  error = '';

  onSubmit(): void {
    if (this.loginForm.invalid) return;

    this.loading = true;
    this.error = '';

    const { username, password } = this.loginForm.value;
    this.authService.login(username!, password!).subscribe({
      next: () => {
        const user = this.authService.user();
        if (user?.roles) {
          if (user.roles.includes('ADMIN')) {
            this.router.navigate(['/home']);
          } else if (user.roles.includes('SELLER')) {
            this.router.navigate(['/vendedor/mi-tienda']);
          } else {
            this.router.navigate(['/home']);
          }
        } else {
          this.router.navigate(['/home']);
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Error al iniciar sesión. Inténtalo de nuevo.';
      }
    });
  }
}
