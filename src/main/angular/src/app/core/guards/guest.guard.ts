import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/state/auth.service';

/**
 * Guest guard - prevents authenticated users from accessing login/register pages.
 * Redirects to /home if already logged in.
 */
export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return router.parseUrl('/home');
  }

  return true;
};
