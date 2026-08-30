import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { PageHeaderComponent } from '../../shared/components/layout-helpers/page-header/page-header.component';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [TranslocoModule, PageHeaderComponent],
  template: /*html*/ `
    <ng-container *transloco="let t">
      <section class="p-6">
        <app-page-header [title]="t('settings.title')" [subtitle]="t('settings.comingSoon')" />
      </section>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {}
