import { Directive, Input, TemplateRef, ViewContainerRef, inject } from '@angular/core';
import { AuthService, EffectiveRole } from '../../core/services/state/auth.service';

/**
 * Structural directive to show/hide content based on effective role.
 * Usage: *appRole="'ADMIN'" or *appRole="['USER', 'ADMIN']"
 */
@Directive({
  selector: '[appRole]',
  standalone: true
})
export class RoleDirective {
  private authService = inject(AuthService);
  private templateRef = inject(TemplateRef<any>);
  private viewContainer = inject(ViewContainerRef);

  @Input() set appRole(roles: EffectiveRole | EffectiveRole[]) {
    const allowed = Array.isArray(roles) ? roles : [roles];
    const current = this.authService.effectiveRole();

    this.viewContainer.clear();
    if (allowed.includes(current)) {
      this.viewContainer.createEmbeddedView(this.templateRef);
    }
  }
}
