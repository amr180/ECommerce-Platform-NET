import { Routes } from '@angular/router';

/** Two fully separated areas, each lazy loaded with its own shell, routes and guards. */
export const routes: Routes = [
  { path: 'admin', loadChildren: () => import('./admin/admin.routes').then((m) => m.ADMIN_ROUTES) },
  { path: '', loadChildren: () => import('./storefront/storefront.routes').then((m) => m.STOREFRONT_ROUTES) },
  { path: '**', redirectTo: '' },
];
