import { Component, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { Subject, takeUntil } from 'rxjs';
import { ButtonComponent } from '../../shared/components/ui/button/button.component';
import { LangToggleComponent } from '../../shared/components/lang-toggle/lang-toggle.component';

//Public landing/home page with i18n support
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslocoModule, ButtonComponent, LangToggleComponent],
  template: /*html*/`
    <ng-container *transloco="let t">
      <div class="min-h-screen bg-gray-50">
        <section class="relative overflow-hidden rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 px-4 py-16 text-center sm:px-6 sm:py-24 lg:px-8">
          <!-- Language toggle -->
          <div class="absolute right-4 top-4">
            <app-lang-toggle />
          </div>

          <h1 class="text-4xl font-bold tracking-tight text-white sm:text-6xl">
            {{ t('welcome.title') }}
          </h1>
          <p class="mx-auto mt-6 max-w-lg text-xl text-slate-300">
            {{ t('welcome.subtitle') }}
          </p>

          <app-button variant="primary" routerLink="/login" class="mt-8">
            {{ t('welcome.auth.login') }}
          </app-button>
          <app-button variant="secondary" routerLink="/signup" class="mt-8 ml-4">
            {{ t('welcome.auth.signup') }}
          </app-button>
          <button routerLink="/browse" class="mt-8 ml-4 rounded-lg bg-indigo-600 px-8 py-3 font-semibold text-white transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
            {{ t('welcome.cta') }}
          </button>
        </section>

        <section class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <!-- Featured content -->
        </section>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})

export class WelcomePage implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly meta: Meta,
    private readonly title: Title,
    private readonly translocoService: TranslocoService
  ) { }

  ngOnInit(): void {
    // Set initial meta tags based on current language
    this.updateMetaTags();

    // Update meta tags when language changes
    this.translocoService.langChanges$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.updateMetaTags();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private updateMetaTags(): void {
    const lang = this.translocoService.getActiveLang();
    const title = lang === 'es'
      ? 'Amazin - Compra y Vende Localmente | Mercado Comunitario'
      : 'Amazin - Buy & Sell Locally | Community Marketplace';
    const description = lang === 'es'
      ? 'Descubre ofertas locales y conecta con tu comunidad'
      : 'Discover local deals and connect with your community marketplace';

    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:image', content: '/assets/og-home.jpg' });
  }
}
