import { ChangeDetectionStrategy, Component, inject, PLATFORM_ID, signal } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { cn } from '../../utils/cn';

/** Switches between the application's supported languages. */
@Component({
  selector: 'app-lang-toggle',
  standalone: true,
  template: /*html*/ `
    <div
      role="group"
      [attr.aria-label]="'common.language' | transloco"
      class="inline-flex rounded-lg border border-border bg-card p-0.5"
    >
      @for (language of languages; track language) {
        <button
          type="button"
          [class]="
            cn(
              'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
              language === activeLang()
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )
          "
          [attr.aria-pressed]="language === activeLang()"
          (click)="onLangChange(language)"
        >
          {{ language.toUpperCase() }}
        </button>
      }
    </div>
  `,
  imports: [TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LangToggleComponent {
  protected readonly cn = cn;
  readonly languages = ['en', 'es'] as const;
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly translocoService = inject(TranslocoService);
  readonly activeLang = signal(this.translocoService.getActiveLang());

  constructor() {
    this.setDocumentLanguage(this.activeLang());
  }

  onLangChange(lang: string): void {
    this.activeLang.set(lang);
    this.translocoService.setActiveLang(lang);
    this.setDocumentLanguage(lang);
  }

  private setDocumentLanguage(lang: string): void {
    if (isPlatformBrowser(this.platformId)) {
      this.document.documentElement.setAttribute('lang', lang);
    }
  }
}
