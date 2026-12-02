import { ChangeDetectionStrategy, Component, ElementRef, HostListener, inject, signal, viewChild } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { SystemStatusStore } from './system-status.store';
import { AuthService } from '@core/auth/auth.service';
import { StoreConfigService } from '@core/config/store-config.service';
import { ClickOutsideDirective } from '@shared/directives/click-outside.directive';
import { ImgFallbackDirective } from '@shared/directives/img-fallback.directive';
import { AvatarComponent } from '@shared/ui';

interface NavItem {
  label: string;
  icon: string;
  path: string;
}

@Component({
  selector: 'app-admin-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ClickOutsideDirective, ImgFallbackDirective, AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-shell.component.html',
})
export class AdminShellComponent {
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);
  protected readonly config = inject(StoreConfigService);

  protected readonly status = inject(SystemStatusStore).status;
  protected readonly drawerOpen = signal(false);
  protected readonly alertsOpen = signal(false);
  protected readonly profileOpen = signal(false);
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('q');

  protected readonly main: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', path: 'dashboard' },
    { label: 'Inventory & Warehousing', icon: 'inventory_2', path: 'inventory' },
    { label: 'Orders & Fulfillment', icon: 'local_shipping', path: 'orders' },
    { label: 'Customers', icon: 'group', path: 'customers' },
    { label: 'Financial Reports & Accounting', icon: 'account_balance', path: 'finance' },
  ];
  protected readonly system: NavItem[] = [{ label: 'Settings', icon: 'settings', path: 'settings' }];

  constructor() {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.drawerOpen.set(false);
      this.alertsOpen.set(false);
      this.profileOpen.set(false);
    });
  }

  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent): void {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      this.searchInput()?.nativeElement.focus();
    }
    if (e.key === 'Escape') this.drawerOpen.set(false);
  }

  /** Order numbers go to the orders screen, everything else (SKU, product title) to inventory. */
  protected search(value: string): void {
    const q = value.trim();
    if (!q) return;
    const isOrder = /^#?[A-Z]{2,4}-\d+/i.test(q);
    void this.router.navigate(['/admin', isOrder ? 'orders' : 'inventory'], { queryParams: { q: q.replace(/^#/, '') } });
  }
}
