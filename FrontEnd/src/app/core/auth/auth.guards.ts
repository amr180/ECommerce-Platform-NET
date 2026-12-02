import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Customer area: needs any signed-in user. */
export const customerGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isAuthenticated() ? true : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** Admin area: needs an admin session; customers are bounced to the admin login. */
export const adminGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isAdmin() ? true : router.createUrlTree(['/admin/login'], { queryParams: { returnUrl: state.url } });
};

/**
 * Login pages. Admin login: only a signed-in admin is bounced to the console (a signed-in *customer* may open it
 * to switch accounts). Customer login: any signed-in user goes to their area.
 */
export const guestGuard = (area: 'admin' | 'customer'): CanActivateFn => () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAdmin()) return router.createUrlTree(['/admin']);
  if (area === 'customer' && auth.isAuthenticated()) return router.createUrlTree(['/account']);
  return true;
};
