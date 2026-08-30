import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FloatingToolbarComponent } from '../../shared/components/floating-toolbar/floating-toolbar.component';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet, FloatingToolbarComponent],
  template: `
    <app-floating-toolbar [showHome]="true" />
    <div class="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <router-outlet />
    </div>
  `,
})
export class AuthLayoutComponent {}
