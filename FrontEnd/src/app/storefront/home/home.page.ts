import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, input, untracked } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { CatalogApi } from '@core/api/store/catalog.api';
import { StoreConfigService } from '@core/config/store-config.service';
import { errorMessage } from '@core/http/api.interceptors';
import { ProductSort, ProductSummary } from '@core/models';
import { CartStore } from '@core/state/cart.store';
import { WishlistStore } from '@core/state/wishlist.store';
import { ProductFeed } from './product-feed';
import { ToastService } from '@shared/services/toast.service';
import { CatalogFilterState, CatalogSectionComponent } from './ui/catalog-section.component';
import { FaqSectionComponent } from './ui/faq-section.component';
import { FlashDealsComponent } from './ui/flash-deals.component';
import { HeroSectionComponent } from './ui/hero-section.component';
import { RecentPurchaseToastComponent } from './ui/recent-purchase-toast.component';
import { TestimonialsComponent } from './ui/testimonials.component';
import { TrustBarComponent } from './ui/trust-bar.component';

const PAGE_SIZE = 12;

@Component({
  selector: 'app-home-page',
  imports: [HeroSectionComponent, TrustBarComponent, FlashDealsComponent, CatalogSectionComponent, TestimonialsComponent, FaqSectionComponent, RecentPurchaseToastComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col w-full">
      <app-hero-section [hero]="hero.value()" (buyNow)="buyNow()" />
      <app-trust-bar [items]="config.config()?.trustBar ?? []" />
      <app-flash-deals [deals]="deals.value()" (claim)="addToCart($event)" />
      <app-catalog-section
        [items]="feed.items()"
        [total]="feed.total()"
        [facets]="feed.facets()"
        [note]="feed.note()"
        [loading]="feed.loading()"
        [loadingMore]="feed.loadingMore()"
        [hasMore]="feed.hasMore()"
        [error]="feed.error()"
        [filters]="filters()"
        [heading]="heading()"
        [wishlistIds]="wishlist.idSet()"
        (sortChange)="update({ sort: $event === 'featured' ? null : $event })"
        (reset)="reset()"
        (toggleCategory)="toggleCategory($event)"
        (maxPriceChange)="update({ maxPrice: $event })"
        (inStockChange)="update({ inStock: $event ? 1 : null })"
        (minRatingChange)="update({ rating: $event || null })"
        (loadMore)="feed.loadMore()"
        (add)="addToCart($event.product, $event.variantId)"
        (wishlistToggle)="toggleWish($event)"
        (retry)="feed.retry()"
      />
      <!-- below the fold: loaded (and its data requested) only when scrolled near -->
      @defer (on viewport; prefetch on idle) {
        <app-testimonials [reviews]="reviews.value() ?? []" />
        <app-faq-section [faqs]="faqs.value() ?? []" />
      } @placeholder {
        <div class="h-96"></div>
      }
    </div>
    <app-recent-purchase-toast />
  `,
})
export class HomePage {
  private readonly api = inject(CatalogApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly cart = inject(CartStore);
  private readonly wishlist = inject(WishlistStore);
  protected readonly config = inject(StoreConfigService);

  // The whole filter state lives in the URL (?q=&category=&maxPrice=&inStock=&rating=&sort=&collection=&page=)
  readonly q = input<string>();
  readonly category = input<string | string[]>();
  readonly maxPrice = input<string>();
  readonly inStock = input<string>();
  readonly rating = input<string>();
  readonly sort = input<string>();
  readonly collection = input<string>();

  protected readonly filters = computed<CatalogFilterState>(() => ({
    categories: ([] as string[]).concat(this.category() ?? []),
    maxPrice: Number(this.maxPrice()) || 0,
    inStockOnly: this.inStock() === '1',
    minRating: Number(this.rating()) || 0,
    sort: (this.sort() as ProductSort | undefined) ?? 'featured',
  }));
  protected readonly heading = computed(() =>
    this.collection() === 'flash-deals' ? 'Flash deals' : this.collection() === 'best-sellers' ? 'Best sellers' : this.q() ? `Results for “${this.q()}”` : 'Apex Verified Hardware',
  );

  protected readonly hero = rxResource({ stream: () => this.api.hero() });
  protected readonly deals = rxResource({ stream: () => this.api.deals() });
  protected readonly reviews = rxResource({ stream: () => this.api.featuredReviews() });
  protected readonly faqs = rxResource({ stream: () => this.api.faqs() });
  protected readonly feed = new ProductFeed(this.api, PAGE_SIZE);

  private readonly query = computed(() => {
    const f = this.filters();
    return {
      q: this.q(),
      categories: f.categories,
      maxPrice: f.maxPrice || undefined,
      inStockOnly: f.inStockOnly || undefined,
      minRating: f.minRating || undefined,
      sort: f.sort,
      collection: this.collection() as 'best-sellers' | 'flash-deals' | undefined,
    };
  });

  constructor() {
    // a new filter/sort/search starts the infinite list over
    effect(() => {
      const q = this.query();
      untracked(() => this.feed.reset(q));
    });
    inject(DestroyRef).onDestroy(() => this.feed.destroy());
  }

  private navigate(params: Record<string, string | number | string[] | null>): void {
    void this.router.navigate([], { queryParams: params, queryParamsHandling: 'merge', fragment: 'catalog' });
  }
  protected update(params: Record<string, string | number | null>): void {
    this.navigate(params);
  }
  protected toggleCategory(slug: string): void {
    const cur = this.filters().categories;
    this.navigate({ category: cur.includes(slug) ? cur.filter((c) => c !== slug) : [...cur, slug] });
  }
  protected reset(): void {
    this.navigate({ q: null, category: null, maxPrice: null, inStock: null, rating: null, sort: null, collection: null });
  }

  protected addToCart(product: ProductSummary, variantId?: string): void {
    this.cart.add({ productId: product.id, variantId, quantity: 1 }).subscribe({
      next: () => this.toast.success('Added to your bag!', product.name, { label: 'View bag', route: '/cart' }),
      error: (e) => this.toast.error('Could not add this item', errorMessage(e)),
    });
  }
  protected buyNow(): void {
    const product = this.hero.value()?.product;
    if (!product) return;
    this.cart.add({ productId: product.id, quantity: 1 }).subscribe({
      next: () => void this.router.navigateByUrl('/cart'),
      error: (e) => this.toast.error('Could not add this item', errorMessage(e)),
    });
  }
  protected toggleWish(p: ProductSummary): void {
    if (!this.wishlist.toggle(p.id)) void this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
  }
}
