import { Routes } from '@angular/router';
import { customerGuard, guestGuard } from '@core/auth/auth.guards';
import { StorefrontShellComponent } from './layout/storefront-shell/storefront-shell.component';

export const STOREFRONT_ROUTES: Routes = [
  {
    path: '',
    component: StorefrontShellComponent,
    children: [
      { path: '', pathMatch: 'full', title: 'Shop', loadComponent: () => import('./home/home.page').then((m) => m.HomePage) },
      { path: 'products/:slug', title: 'Product', loadComponent: () => import('./product/product.page').then((m) => m.ProductPage) },
      { path: 'cart', title: 'Cart & Checkout', loadComponent: () => import('./cart/cart.page').then((m) => m.CartPage) },
      { path: 'orders/track', title: 'Track your order', loadComponent: () => import('./tracking/track-lookup.page').then((m) => m.TrackLookupPage) },
      { path: 'orders/:number/tracking', title: 'Order tracking', loadComponent: () => import('./tracking/tracking.page').then((m) => m.TrackingPage) },
      {
        path: 'account',
        canActivate: [customerGuard],
        loadChildren: () => import('./account/account.routes').then((m) => m.ACCOUNT_ROUTES),
      },
      { path: 'login', title: 'Sign in', canActivate: [guestGuard('customer')], loadComponent: () => import('./auth/login.page').then((m) => m.LoginPage) },
    ],
  },
];
