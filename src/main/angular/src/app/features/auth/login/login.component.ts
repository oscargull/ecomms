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
  selector: 'app-login',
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
            {{ t('auth.login.title') }}
          </h2>
          <p class="mt-1 text-sm text-muted-foreground">
            {{ t('auth.login.subtitle') }}
          </p>

          @if (error) {
            <hlm-alert variant="destructive" class="mt-4">
              <h4 hlmAlertTitle>{{ t('auth.login.error') }}</h4>
              <div hlmAlertDescription>{{ error }}</div>
            </hlm-alert>
          }

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="mt-6 space-y-4">
            <div class="space-y-2">
              <label hlmLabel for="username">{{ t('auth.login.username') }}</label>
              <input
                hlmInput
                id="username"
                type="text"
                formControlName="username"
                [placeholder]="t('auth.login.usernamePlaceholder')"
              />
            </div>

            <div class="space-y-2">
              <label hlmLabel for="password">{{ t('auth.login.password') }}</label>
              <input
                hlmInput
                id="password"
                type="password"
                formControlName="password"
                [placeholder]="t('auth.login.passwordPlaceholder')"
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
                {{ t('auth.login.submitting') }}
              } @else {
                {{ t('auth.login.submit') }}
              }
            </button>
          </form>

          <div class="mt-6 space-y-2 text-center text-sm text-muted-foreground">
            <p>
              {{ t('auth.login.noAccount') }}
              <a routerLink="/register" class="font-medium text-primary hover:underline">
                {{ t('auth.login.signupLink') }}
              </a>
            </p>
            <p>
              <a href="#" class="font-medium text-muted-foreground hover:underline">
                {{ t('auth.login.forgotPassword') }}
              </a>
            </p>
          </div>
        </div>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly form = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  protected error = '';
  protected loading = false;

  protected onSubmit(): void {
    if (this.form.invalid) return;

    this.loading = true;
    this.error = '';

    const { username, password } = this.form.getRawValue();
    this.authService.login(username, password).subscribe({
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
