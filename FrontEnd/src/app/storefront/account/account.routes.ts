import { Routes } from '@angular/router';
import { AccountShellComponent } from './account-shell.component';

export const ACCOUNT_ROUTES: Routes = [
  {
    path: '',
    component: AccountShellComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'orders' },
      { path: 'orders', title: 'Order history', loadComponent: () => import('./orders-tab.component').then((m) => m.OrdersTabComponent) },
      { path: 'addresses', title: 'Addresses', loadComponent: () => import('./addresses-tab.component').then((m) => m.AddressesTabComponent) },
      { path: 'payments', title: 'Payment methods', loadComponent: () => import('./payments-tab.component').then((m) => m.PaymentsTabComponent) },
      { path: 'warranties', title: 'Warranties', loadComponent: () => import('./warranties-tab.component').then((m) => m.WarrantiesTabComponent) },
      { path: 'wishlist', title: 'Wishlist', loadComponent: () => import('./wishlist-tab.component').then((m) => m.WishlistTabComponent) },
    ],
  },
];
