import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { LucideMoon, LucideSun } from '@lucide/angular';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmKbdImports } from '@spartan-ng/helm/kbd';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmTypographyImports } from '@spartan-ng/helm/typography';
import { StockBadgeComponent } from '../../shared/components/ui/stock-badge/stock-badge.component';
import { ThemePreference } from '../../shared/theme/theme.types';
import { ThemeService } from '../../shared/theme/theme.service';
import { LangToggleComponent } from '../../shared/components/lang-toggle/lang-toggle.component';

@Component({
  selector: 'app-ui-showcase',
  standalone: true,
  imports: [
    TranslocoModule,
    LucideSun,
    LucideMoon,
    LangToggleComponent,
    HlmAlertImports,
    HlmAvatarImports,
    HlmBadgeImports,
    HlmCardImports,
    HlmKbdImports,
    HlmLabelImports,
    HlmSeparatorImports,
    HlmSkeletonImports,
    HlmTypographyImports,
    StockBadgeComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: /*html*/ `
    <ng-container *transloco="let t">
      <main class="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 lg:px-8">
        <div class="mx-auto max-w-6xl space-y-10">
          <header class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p class="text-sm font-medium text-muted-foreground">{{ t('uiShowcase.devOnly') }}</p>
              <h1 class="text-3xl font-semibold tracking-tight">{{ t('uiShowcase.title') }}</h1>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <app-lang-toggle />
              <button
                type="button"
                class="inline-flex size-10 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                (click)="theme.setPreference(theme.resolvedTheme() === 'dark' ? 'light' : 'dark')"
                [attr.aria-label]="t('uiShowcase.toggleTheme')"
              >
                @if (theme.resolvedTheme() === 'dark') {
                  <svg lucideSun [size]="18"></svg>
                } @else {
                  <svg lucideMoon [size]="18"></svg>
                }
              </button>
            </div>
          </header>

          <section class="space-y-3">
            <h2 class="text-xl font-semibold">{{ t('uiShowcase.sections.badges') }}</h2>
            <div class="flex flex-wrap items-center gap-2">
              <span hlmBadge>{{ t('uiShowcase.badges.default') }}</span>
              <span hlmBadge variant="secondary">{{ t('uiShowcase.badges.secondary') }}</span>
              <span hlmBadge variant="destructive">{{ t('uiShowcase.badges.destructive') }}</span>
              <span hlmBadge variant="outline">{{ t('uiShowcase.badges.outline') }}</span>
              <app-stock-badge [stock]="20" />
              <app-stock-badge [stock]="5" />
              <app-stock-badge [stock]="0" />
            </div>
          </section>

          <section class="space-y-3">
            <h2 class="text-xl font-semibold">{{ t('uiShowcase.sections.card') }}</h2>
            <div class="grid gap-4 md:grid-cols-2">
              <hlm-card>
                <hlm-card-header>
                  <h3 hlmCardTitle>{{ t('uiShowcase.card.title') }}</h3>
                  <p hlmCardDescription>{{
                    t('uiShowcase.card.description')
                  }}</p>
                </hlm-card-header>
                <div hlmCardContent>{{ t('uiShowcase.card.content') }}</div>
                <hlm-card-footer class="justify-end">
                  <span hlmBadge>{{ t('uiShowcase.badges.default') }}</span>
                </hlm-card-footer>
              </hlm-card>
              <hlm-card class="justify-center">
                <div hlmCardContent class="space-y-3">
                  <div hlmSkeleton class="h-4 w-2/3"></div>
                  <div hlmSkeleton class="h-4 w-full"></div>
                  <div hlmSkeleton class="h-8 w-1/2"></div>
                </div>
              </hlm-card>
            </div>
          </section>

          <section class="space-y-3">
            <h2 class="text-xl font-semibold">{{ t('uiShowcase.sections.alert') }}</h2>
            <hlm-alert>
              <h4 hlmAlertTitle>{{ t('uiShowcase.alert.title') }}</h4>
              <div hlmAlertDescription>{{ t('uiShowcase.alert.description') }}</div>
            </hlm-alert>
            <hlm-alert variant="destructive">
              <h4 hlmAlertTitle>{{ t('uiShowcase.alert.destructiveTitle') }}</h4>
              <div hlmAlertDescription>{{
                t('uiShowcase.alert.destructiveDescription')
              }}</div>
            </hlm-alert>
          </section>

          <section class="space-y-3">
            <h2 class="text-xl font-semibold">{{ t('uiShowcase.sections.primitives') }}</h2>
            <div class="flex flex-wrap items-end gap-6">
              <div class="space-y-2">
                <label hlmLabel for="ui-showcase-field">{{ t('uiShowcase.label') }}</label>
                <div class="h-9 rounded-md border border-input bg-card px-3 text-muted-foreground">
                  {{ t('uiShowcase.inputPlaceholder') }}
                </div>
              </div>
              <hlm-avatar>
                <img hlmAvatarImage src="https://i.pravatar.cc/64" alt="E-COMMS" />
              </hlm-avatar>
              <hlm-avatar>
                <span hlmAvatarFallback>AM</span>
              </hlm-avatar>
              <hlm-separator orientation="vertical" class="h-10" />
              <kbd hlmKbd>⌘ K</kbd>
            </div>
          </section>

          <section class="space-y-3">
            <h2 class="text-xl font-semibold">{{ t('uiShowcase.sections.typography') }}</h2>
            <div class="space-y-2">
              <h3 hlmH3>{{ t('uiShowcase.typography.heading') }}</h3>
              <p hlmLead>{{ t('uiShowcase.typography.lead') }}</p>
              <p hlmMuted>{{
                t('uiShowcase.typography.muted')
              }}</p>
            </div>
          </section>
        </div>
      </main>
    </ng-container>
  `,
})
export class UiShowcasePage {
  readonly theme = inject(ThemeService);
}
