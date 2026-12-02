import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { BuyRequest, ProductBuyBoxComponent } from './product-buy-box.component';
import { ProductGalleryComponent } from './product-gallery.component';
import type { ProductDetail } from './product.types';

@Component({
  selector: 'app-product-hero',
  imports: [ProductGalleryComponent, ProductBuyBoxComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="w-full max-w-7xl mx-auto px-gutter py-space-md lg:py-space-lg">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-space-lg lg:gap-gutter-desktop items-start">
        <app-product-gallery
          [product]="product()"
          [wished]="wished()"
          (wishlistToggle)="wishlistToggle.emit()"
          (reviews)="reviews.emit()" />
        <app-product-buy-box [product]="product()" [busy]="busy()" (buyRequest)="buyRequest.emit($event)" />
      </div>
    </section>
  `,
})
export class ProductHeroComponent {
  readonly product = input.required<ProductDetail>();
  readonly wished = input(false);
  readonly busy = input(false);

  readonly wishlistToggle = output<void>();
  readonly reviews = output<void>();
  readonly buyRequest = output<BuyRequest>();
}
