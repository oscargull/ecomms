import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { LucideMoon, LucideSun } from '@lucide/angular';
import {
  AlertComponent,
  AlertDescriptionComponent,
  AlertTitleComponent,
} from '../../shared/components/ui/alert/alert.component';
import {
  AvatarComponent,
  AvatarFallbackComponent,
  AvatarImageComponent,
} from '../../shared/components/ui/avatar/avatar.component';
import { BadgeComponent } from '../../shared/components/ui/badge/badge.component';
import {
  CardComponent,
  CardContentComponent,
  CardDescriptionComponent,
  CardFooterComponent,
  CardHeaderComponent,
  CardTitleComponent,
} from '../../shared/components/ui/card/card.component';
import { KbdComponent } from '../../shared/components/ui/kbd/kbd.component';
import { LabelComponent } from '../../shared/components/ui/label/label.component';
import { SeparatorComponent } from '../../shared/components/ui/separator/separator.component';
import { SkeletonComponent } from '../../shared/components/ui/skeleton/skeleton.component';
import { StockBadgeComponent } from '../../shared/components/ui/stock-badge/stock-badge.component';
import { TypographyComponent } from '../../shared/components/ui/typography/typography.component';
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
    AlertComponent,
    AlertTitleComponent,
    AlertDescriptionComponent,
    AvatarComponent,
    AvatarImageComponent,
    AvatarFallbackComponent,
    BadgeComponent,
    CardComponent,
    CardHeaderComponent,
    CardTitleComponent,
    CardDescriptionComponent,
    CardContentComponent,
    CardFooterComponent,
    KbdComponent,
    LabelComponent,
    SeparatorComponent,
    SkeletonComponent,
    StockBadgeComponent,
    TypographyComponent,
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
              <app-badge>{{ t('uiShowcase.badges.default') }}</app-badge>
              <app-badge variant="secondary">{{ t('uiShowcase.badges.secondary') }}</app-badge>
              <app-badge variant="destructive">{{ t('uiShowcase.badges.destructive') }}</app-badge>
              <app-badge variant="outline">{{ t('uiShowcase.badges.outline') }}</app-badge>
              <app-stock-badge [stock]="20" />
              <app-stock-badge [stock]="5" />
              <app-stock-badge [stock]="0" />
            </div>
          </section>

          <section class="space-y-3">
            <h2 class="text-xl font-semibold">{{ t('uiShowcase.sections.card') }}</h2>
            <div class="grid gap-4 md:grid-cols-2">
              <app-card>
                <app-card-header>
                  <app-card-title>{{ t('uiShowcase.card.title') }}</app-card-title>
                  <app-card-description>{{
                    t('uiShowcase.card.description')
                  }}</app-card-description>
                </app-card-header>
                <app-card-content>{{ t('uiShowcase.card.content') }}</app-card-content>
                <app-card-footer class="justify-end">
                  <app-badge>{{ t('uiShowcase.badges.default') }}</app-badge>
                </app-card-footer>
              </app-card>
              <app-card class="justify-center">
                <app-card-content class="space-y-3">
                  <app-skeleton class="h-4 w-2/3" />
                  <app-skeleton class="h-4 w-full" />
                  <app-skeleton class="h-8 w-1/2" />
                </app-card-content>
              </app-card>
            </div>
          </section>

          <section class="space-y-3">
            <h2 class="text-xl font-semibold">{{ t('uiShowcase.sections.alert') }}</h2>
            <app-alert>
              <app-alert-title>{{ t('uiShowcase.alert.title') }}</app-alert-title>
              <app-alert-description>{{ t('uiShowcase.alert.description') }}</app-alert-description>
            </app-alert>
            <app-alert variant="destructive">
              <app-alert-title>{{ t('uiShowcase.alert.destructiveTitle') }}</app-alert-title>
              <app-alert-description>{{
                t('uiShowcase.alert.destructiveDescription')
              }}</app-alert-description>
            </app-alert>
          </section>

          <section class="space-y-3">
            <h2 class="text-xl font-semibold">{{ t('uiShowcase.sections.primitives') }}</h2>
            <div class="flex flex-wrap items-end gap-6">
              <div class="space-y-2">
                <app-label for="ui-showcase-field">{{ t('uiShowcase.label') }}</app-label>
                <div class="h-9 rounded-md border border-input bg-card px-3 text-muted-foreground">
                  {{ t('uiShowcase.inputPlaceholder') }}
                </div>
              </div>
              <app-avatar>
                <app-avatar-image src="https://i.pravatar.cc/64" alt="Amazin" />
              </app-avatar>
              <app-avatar>
                <app-avatar-fallback>AM</app-avatar-fallback>
              </app-avatar>
              <app-separator class="h-10" orientation="vertical" />
              <app-kbd>⌘ K</app-kbd>
            </div>
          </section>

          <section class="space-y-3">
            <h2 class="text-xl font-semibold">{{ t('uiShowcase.sections.typography') }}</h2>
            <div class="space-y-2">
              <app-typography variant="h3">{{ t('uiShowcase.typography.heading') }}</app-typography>
              <app-typography variant="lead">{{ t('uiShowcase.typography.lead') }}</app-typography>
              <app-typography variant="muted">{{
                t('uiShowcase.typography.muted')
              }}</app-typography>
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
