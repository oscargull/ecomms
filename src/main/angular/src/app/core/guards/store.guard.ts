import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/state/auth.service';

export const storeGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.hasStore()) {
    return true;
  }

  return router.parseUrl('/my-store');
};
