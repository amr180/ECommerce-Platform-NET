import { Routes } from '@angular/router';
import { adminGuard, guestGuard } from '@core/auth/auth.guards';
import { AdminShellComponent } from './layout/admin-shell.component';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'login',
    title: 'Admin sign in',
    canActivate: [guestGuard('admin')],
    loadComponent: () => import('./auth/admin-login.page').then((m) => m.AdminLoginPage),
  },
  {
    path: '',
    component: AdminShellComponent,
    canActivate: [adminGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', title: 'Dashboard', loadComponent: () => import('./dashboard/dashboard.page').then((m) => m.DashboardPage) },
      { path: 'orders', title: 'Orders & Fulfillment', loadComponent: () => import('./orders/orders.page').then((m) => m.OrdersPage) },
      { path: 'inventory', title: 'Inventory & Warehousing', loadComponent: () => import('./inventory/inventory.page').then((m) => m.InventoryPage) },
      { path: 'customers', title: 'Customers', loadComponent: () => import('./customers/customers.page').then((m) => m.CustomersPage) },
      { path: 'finance', title: 'Financial Reports & Accounting', loadComponent: () => import('./finance/finance.page').then((m) => m.FinancePage) },
      { path: 'settings', title: 'Settings & Integrations', loadComponent: () => import('./settings/settings.page').then((m) => m.SettingsPage) },
    ],
  },
];
