import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ResolvedTheme, ThemePreference } from './theme.types';

const THEME_STORAGE_KEY = 'ecomms-theme-preference';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly preference = signal<ThemePreference>('system');
  readonly resolvedTheme = signal<ResolvedTheme>('light');

  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private mediaQuery?: MediaQueryList;

  initialize(): void {
    if (!this.isBrowser) return;

    this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    this.mediaQuery.addEventListener('change', this.handleSystemChange);
    this.setPreference(this.readStoredPreference(), { persist: false });
  }

  setPreference(preference: ThemePreference, options = { persist: true }): void {
    this.preference.set(preference);
    this.resolvedTheme.set(this.resolveTheme(preference));
    document.documentElement.classList.toggle('dark', this.resolvedTheme() === 'dark');

    if (options.persist && this.isBrowser) {
      if (preference === 'system') {
        localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        localStorage.setItem(THEME_STORAGE_KEY, preference);
      }
    }
  }

  private resolveTheme(preference: ThemePreference): ResolvedTheme {
    if (preference !== 'system') return preference;
    return this.isBrowser && this.mediaQuery?.matches ? 'dark' : 'light';
  }

  private handleSystemChange = (event: MediaQueryListEvent): void => {
    if (this.preference() !== 'system') return;
    this.resolvedTheme.set(event.matches ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', event.matches);
  };

  private readStoredPreference(): ThemePreference {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  }
}
