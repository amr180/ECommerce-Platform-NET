import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { CatalogApi } from '@core/api/store/catalog.api';
import { AuthService } from '@core/auth/auth.service';
import { errorMessage } from '@core/http/api.interceptors';
import { CartStore } from '@core/state/cart.store';
import { WishlistStore } from '@core/state/wishlist.store';
import { DialogService } from '@shared/services/dialog.service';
import { ToastService } from '@shared/services/toast.service';
import { ErrorStateComponent, SkeletonComponent } from '@shared/ui';
import { BuyRequest } from './ui/product-buy-box.component';
import { ProductBreadcrumbComponent } from './ui/product-breadcrumb.component';
import { ProductFeaturesComponent } from './ui/product-features.component';
import { ProductHeroComponent } from './ui/product-hero.component';
import { ProductReviewsComponent } from './ui/product-reviews.component';

@Component({
  selector: 'app-product-page',
  imports: [ProductBreadcrumbComponent, ProductHeroComponent, ProductFeaturesComponent, ProductReviewsComponent, ErrorStateComponent, SkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col w-full">
      @if (product.error(); as err) {
        <div class="max-w-3xl mx-auto w-full p-space-lg"><app-error-state [error]="err" title="This product is not available" (retry)="product.reload()" /></div>
      } @else if (product.value(); as p) {
        <app-product-breadcrumb [items]="p.breadcrumb" />
        <app-product-hero
          [product]="p"
          [wished]="wishlist.has(p.id)"
          [busy]="busy()"
          (wishlistToggle)="toggleWish(p.id)"
          (reviews)="scrollToReviews()"
          (buyRequest)="buy($event)" />
        <app-product-features [product]="p" />
      } @else {
        <div class="max-w-7xl mx-auto w-full px-gutter py-space-lg grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          <app-skeleton class="lg:col-span-7" height="36rem" />
          <app-skeleton class="lg:col-span-5" height="36rem" />
        </div>
      }
      <app-product-reviews [summary]="reviews.value()" (write)="writeReview()" />
    </div>
  `,
})
export class ProductPage {
  private readonly api = inject(CatalogApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);
  private readonly auth = inject(AuthService);
  private readonly cart = inject(CartStore);
  protected readonly wishlist = inject(WishlistStore);

  readonly slug = input.required<string>();
  protected readonly busy = signal(false);

  protected readonly product = rxResource({ params: () => this.slug(), stream: ({ params }) => this.api.product(params) });
  protected readonly reviews = rxResource({ params: () => this.slug(), stream: ({ params }) => this.api.productReviews(params) });
  protected readonly productId = computed(() => this.product.value()?.id);

  protected buy(req: BuyRequest): void {
    const p = this.product.value();
    if (!p) return;
    this.busy.set(true);
    this.cart.add({ productId: p.id, variantId: req.variantId, quantity: 1, bundleId: req.withBundle ? p.bundle?.id : undefined }).subscribe({
      next: () => {
        this.busy.set(false);
        if (req.checkout) void this.router.navigateByUrl('/cart');
        else this.toast.success('Added to your bag!', p.name, { label: 'View bag', route: '/cart' });
      },
      error: (e) => {
        this.busy.set(false);
        this.toast.error('Could not add this item', errorMessage(e));
      },
    });
  }

  protected toggleWish(id: string): void {
    if (!this.wishlist.toggle(id)) void this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
  }

  protected scrollToReviews(): void {
    document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected async writeReview(): Promise<void> {
    if (!this.auth.isAuthenticated()) return void this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
    const v = await this.dialogs.form({
      title: 'Write a review',
      fields: [
        { key: 'rating', label: 'Rating (1-5)', type: 'number', value: 5, min: 1, required: true },
        { key: 'title', label: 'Headline' },
        { key: 'body', label: 'Your experience', type: 'textarea', required: true },
      ],
      confirmLabel: 'Submit review',
    });
    if (!v) return;
    this.api.submitReview(this.slug(), { rating: Math.min(5, Math.max(1, Number(v['rating']))), title: v['title'] as string, body: v['body'] as string }).subscribe({
      next: () => { this.toast.success('Thanks for your review'); this.reviews.reload(); },
      error: (e) => this.toast.error('Could not submit the review', errorMessage(e)),
    });
  }
}
