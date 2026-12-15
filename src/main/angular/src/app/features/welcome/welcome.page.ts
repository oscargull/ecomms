import { Component, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { Subject, takeUntil } from 'rxjs';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslocoModule, HlmButtonImports],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <div class="flex min-h-screen flex-col items-center justify-center bg-background px-4">
        <!-- Hero -->
        <section class="flex flex-col items-center text-center">
          <h1 class="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            {{ t('welcome.title') }}
          </h1>
          <p class="mt-4 max-w-md text-lg text-muted-foreground">
            {{ t('welcome.subtitle') }}
          </p>

          <!-- Placeholder logo area -->
          <div class="mt-10 flex h-48 w-48 items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card/50 sm:h-64 sm:w-64">
            <span class="text-sm text-muted-foreground">Logo</span>
          </div>

          <!-- Description -->
          <p class="mt-10 max-w-lg text-base leading-relaxed text-muted-foreground">
            {{ t('welcome.description') }}
          </p>

          <!-- Actions -->
          <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a hlmBtn routerLink="/login">
              {{ t('welcome.auth.login') }}
            </a>
            <a hlmBtn variant="outline" routerLink="/register">
              {{ t('welcome.auth.signup') }}
            </a>
            <a hlmBtn variant="ghost" routerLink="/browse">
              {{ t('welcome.cta') }}
            </a>
          </div>
        </section>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WelcomePage implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly meta: Meta,
    private readonly title: Title,
    private readonly translocoService: TranslocoService,
  ) {}

  ngOnInit(): void {
    this.updateMetaTags();
    this.translocoService.langChanges$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.updateMetaTags();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private updateMetaTags(): void {
    const lang = this.translocoService.getActiveLang();
    const title =
      lang === 'es'
        ? 'E-COMMS - Compra y Vende Localmente | Mercado Comunitario'
        : 'E-COMMS - Buy & Sell Locally | Community Marketplace';
    const description =
      lang === 'es'
        ? 'Descubre ofertas locales y conecta con tu comunidad'
        : 'Discover local deals and connect with your community marketplace';

    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:image', content: '/assets/og-home.jpg' });
  }
}
