import { ChangeDetectionStrategy, Component, HostListener, effect, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '@core/auth/auth.service';
import { StoreConfigService } from '@core/config/store-config.service';
import { CartStore } from '@core/state/cart.store';
import { WishlistStore } from '@core/state/wishlist.store';
import { ImgFallbackDirective } from '@shared/directives/img-fallback.directive';
import { StorefrontFooterComponent } from '../storefront-footer/storefront-footer.component';

const COLLAPSE_KEY = 'storefront.sidebar.collapsed';

// label keyword -> Material Symbols icon (falls back to "sell")
const ICONS: [RegExp, string][] = [
  [/new/i, 'new_releases'],
  [/sale|deal|offer|clearance|discount/i, 'local_offer'],
  [/categor/i, 'category'],
  [/collection/i, 'collections_bookmark'],
  [/brand/i, 'workspace_premium'],
  [/best|popular|trend|top/i, 'star'],
  [/track|order|ship|deliver/i, 'local_shipping'],
  [/return|refund/i, 'assignment_return'],
  [/help|support|contact|faq/i, 'help'],
  [/about|story/i, 'info'],
  [/blog|news|journal/i, 'article'],
  [/gift/i, 'redeem'],
];

@Component({
  selector: 'app-storefront-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ImgFallbackDirective, StorefrontFooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './storefront-shell.component.html',
  styleUrl: './storefront-shell.component.css',
})
export class StorefrontShellComponent {
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);
  protected readonly config = inject(StoreConfigService);
  protected readonly cart = inject(CartStore);
  protected readonly wishlist = inject(WishlistStore);

  protected readonly menuOpen = signal(false);
  protected readonly searchOpen = signal(false);
  protected readonly collapsed = signal(this.readCollapsed());
  protected readonly headerHidden = signal(false);
  private lastY = 0;

  /** active only when path AND query params match, so filtered links on "/" don't all light up */
  protected readonly exactMatch = { paths: 'exact', queryParams: 'exact', fragment: 'ignored', matrixParams: 'ignored' } as const;

  constructor() {
    this.cart.refresh();
    // wishlist depends on the session (login / logout)
    effect(() => {
      this.auth.user();
      this.wishlist.load();
    });
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.menuOpen.set(false);
      this.searchOpen.set(false);
    });
  }

  protected toggleSidebar(): void {
    this.collapsed.update((v) => !v);
    try { localStorage.setItem(COLLAPSE_KEY, this.collapsed() ? '1' : '0'); } catch { /* storage unavailable */ }
  } 

  protected toggleSearch(): void {
    this.searchOpen.update((v) => !v);
    if (this.searchOpen()) {
      setTimeout(() => document.getElementById('mobileSearchInput')?.focus(), 60);
    }
  }

  protected iconFor(label: string): string {
    return ICONS.find(([re]) => re.test(label))?.[1] ?? 'sell';
  }

  protected search(q: string): void {
    void this.router.navigate(['/'], { queryParams: { q: q.trim() || null, category: null, collection: null }, fragment: 'catalog' });
    this.searchOpen.set(false);
  }

  private readCollapsed(): boolean {
    try { return localStorage.getItem(COLLAPSE_KEY) === '1'; } catch { return false; }
  }

  @HostListener('window:scroll')
  protected onScroll(): void {
    const y = window.scrollY;
    const goingDown = y > this.lastY;

    // يفضل ظاهر لو احنا فوق خالص أو لو سيرش الموبايل مفتوح
    if (y < 80 || this.searchOpen()) {
      this.headerHidden.set(false);
    } else if (Math.abs(y - this.lastY) > 6) {   // تجاهل الحركات الصغيرة
      this.headerHidden.set(goingDown);
    }
    this.lastY = y;
  }
}
