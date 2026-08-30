import { ApplicationConfig, inject, isDevMode, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { provideLucideIcons, LucideMoon, LucideSun } from '@lucide/angular';
import { TranslocoHttpLoader } from './transloco-loader';
import { provideTransloco } from '@jsverse/transloco';
import { themeProvider } from './shared/theme/theme.provider';
import { AuthService } from './core/services/state/auth.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Restore the session from localStorage before the initial navigation so
    // authGuard doesn't redirect protected routes to /login on page reload.
    provideAppInitializer(() => firstValueFrom(inject(AuthService).init())),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideHttpClient(),
    themeProvider,
    provideLucideIcons(LucideSun, LucideMoon),
    provideTransloco({
      config: {
        availableLangs: ['en', 'es'],
        defaultLang: 'en',
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
      },
      loader: TranslocoHttpLoader,
    }),
  ],
};
