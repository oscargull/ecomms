import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { AuthService } from '../../../core/services/state/auth.service';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmAlertImports } from '@spartan-ng/helm/alert';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslocoModule,
    HlmButtonImports,
    HlmInputImports,
    HlmLabelImports,
    HlmAlertImports,
  ],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <div class="w-full max-w-sm">
        <div class="rounded-xl border border-border bg-card p-8 shadow-lg">
          <h2 class="text-xl font-bold text-card-foreground">
            {{ t('auth.register.title') }}
          </h2>
          <p class="mt-1 text-sm text-muted-foreground">
            {{ t('auth.register.subtitle') }}
          </p>

          @if (error) {
            <hlm-alert variant="destructive" class="mt-4">
              <h4 hlmAlertTitle>{{ t('auth.register.error') }}</h4>
              <div hlmAlertDescription>{{ error }}</div>
            </hlm-alert>
          }

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="mt-6 space-y-4">
            <div class="space-y-2">
              <label hlmLabel for="username">
                {{ t('auth.register.username') }} <span class="text-destructive">*</span>
              </label>
              <input
                hlmInput
                id="username"
                type="text"
                formControlName="username"
                [placeholder]="t('auth.register.usernamePlaceholder')"
              />
            </div>

            <div class="space-y-2">
              <label hlmLabel for="nombre">{{ t('auth.register.fullName') }}</label>
              <input
                hlmInput
                id="nombre"
                type="text"
                formControlName="nombre"
                [placeholder]="t('auth.register.fullNamePlaceholder')"
              />
            </div>

            <div class="space-y-2">
              <label hlmLabel for="email">{{ t('auth.register.email') }}</label>
              <input
                hlmInput
                id="email"
                type="email"
                formControlName="email"
                [placeholder]="t('auth.register.emailPlaceholder')"
              />
            </div>

            <div class="space-y-2">
              <label hlmLabel for="password">
                {{ t('auth.register.password') }} <span class="text-destructive">*</span>
              </label>
              <input
                hlmInput
                id="password"
                type="password"
                formControlName="password"
                [placeholder]="t('auth.register.passwordPlaceholder')"
              />
            </div>

            <div class="space-y-2">
              <label hlmLabel for="confirmPassword">
                {{ t('auth.register.confirmPassword') }} <span class="text-destructive">*</span>
              </label>
              <input
                hlmInput
                id="confirmPassword"
                type="password"
                formControlName="confirmPassword"
                [placeholder]="t('auth.register.confirmPasswordPlaceholder')"
              />
            </div>

            <button
              hlmBtn
              type="submit"
              [disabled]="form.invalid || loading"
            >
              @if (loading) {
                <svg class="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                {{ t('auth.register.submitting') }}
              } @else {
                {{ t('auth.register.submit') }}
              }
            </button>
          </form>

          <div class="mt-6 space-y-2 text-center text-sm text-muted-foreground">
            <p>
              {{ t('auth.register.hasAccount') }}
              <a routerLink="/login" class="font-medium text-primary hover:underline">
                {{ t('auth.register.loginLink') }}
              </a>
            </p>
            <p>
              <a routerLink="/my-store" class="font-medium text-primary hover:underline">
                {{ t('auth.register.storeLink') }}
              </a>
            </p>
          </div>
        </div>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly form = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(20)]],
    nombre: [''],
    email: [''],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required],
  });

  protected error = '';
  protected loading = false;

  protected onSubmit(): void {
    if (this.form.invalid) return;

    const { username, nombre, email, password, confirmPassword } = this.form.getRawValue();

    if (password !== confirmPassword) {
      this.error = 'Passwords do not match.';
      return;
    }

    this.loading = true;
    this.error = '';

    this.authService.register({ username, name: nombre, email, password }).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/home']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || '';
      },
    });
  }
}
