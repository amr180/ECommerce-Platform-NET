import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { WishlistApi } from '@core/api/store/wishlist.api';
import { errorMessage } from '@core/http/api.interceptors';
import { ProductSummary } from '@core/models';
import { CartStore } from '@core/state/cart.store';
import { WishlistStore } from '@core/state/wishlist.store';
import { ToastService } from '@shared/services/toast.service';
import { EmptyStateComponent, ErrorStateComponent, SkeletonComponent } from '@shared/ui';
import { ProductCardComponent } from '../home/ui/product-card.component';

@Component({
  selector: 'app-wishlist-tab',
  imports: [ProductCardComponent, EmptyStateComponent, ErrorStateComponent, SkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (items.error(); as err) { <app-error-state [error]="err" (retry)="items.reload()" /> }
    @else if (items.value(); as list) {
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
        @for (p of list; track p.id) {
          <app-product-card [product]="p" [wished]="wishlist.has(p.id)" (add)="add($event.product, $event.variantId)" (wishlistToggle)="toggle($event)" />
        } @empty { <app-empty-state class="sm:col-span-2" icon="favorite" title="Your wishlist is empty" hint="Tap the heart on any product to save it here." /> }
      </div>
    } @else { <app-skeleton height="20rem" /> }
  `,
})
export class WishlistTabComponent {
  private readonly api = inject(WishlistApi);
  private readonly cart = inject(CartStore);
  private readonly toast = inject(ToastService);
  protected readonly wishlist = inject(WishlistStore);
  protected readonly items = rxResource({ stream: () => this.api.products() });

  protected add(p: ProductSummary, variantId?: string): void {
    this.cart.add({ productId: p.id, variantId, quantity: 1 }).subscribe({ next: () => this.toast.success('Added to your bag!', p.name), error: (e) => this.toast.error('Could not add', errorMessage(e)) });
  }
  protected toggle(p: ProductSummary): void {
    this.wishlist.toggle(p.id);
    setTimeout(() => this.items.reload(), 300);
  }
}
