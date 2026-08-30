import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FloatingToolbarComponent } from '../../shared/components/floating-toolbar/floating-toolbar.component';

@Component({
  selector: 'app-guest-layout',
  standalone: true,
  imports: [RouterOutlet, FloatingToolbarComponent],
  template: `
    <app-floating-toolbar />
    <div class="h-full w-full">
      <router-outlet />
    </div>
  `,
})
export class GuestLayoutComponent {}
