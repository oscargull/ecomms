import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { TranslocoService } from '@jsverse/transloco';

/**
 * Language toggle component using Material button toggle
 * Allows switching between available languages
 */
@Component({
  selector: 'app-lang-toggle',
  standalone: true,
  imports: [CommonModule, MatButtonToggleModule],
  template: /*html*/`
    <mat-button-toggle-group
      [value]="activeLang"
      (change)="onLangChange($event.value)"
      aria-label="Language selection"
    >
      <mat-button-toggle value="en">EN</mat-button-toggle>
      <mat-button-toggle value="es">ES</mat-button-toggle>
    </mat-button-toggle-group>
  `,
  styles: [/*css*/ `
    :host {
      display: inline-block;
    }

    mat-button-toggle-group {
      border-radius: 4px;
      overflow: hidden;
    }

    mat-button-toggle {
      min-width: 48px;
      font-size: 0.875rem;
      font-weight: 500;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LangToggleComponent {
  activeLang: string;

  constructor(private readonly translocoService: TranslocoService) {
    this.activeLang = this.translocoService.getActiveLang();
  }

  onLangChange(lang: string): void {
    this.activeLang = lang;
    this.translocoService.setActiveLang(lang);
  }
}
