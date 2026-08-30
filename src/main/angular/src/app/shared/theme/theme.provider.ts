import { EnvironmentProviders, inject, provideEnvironmentInitializer } from '@angular/core';
import { ThemeService } from './theme.service';

export const themeProvider: EnvironmentProviders = provideEnvironmentInitializer(() => {
  inject(ThemeService).initialize();
});
