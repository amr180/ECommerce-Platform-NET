import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { ProductSummary } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { ImgFallbackDirective } from '@shared/directives/img-fallback.directive';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-product-card',
  imports: [MoneyPipe, NumberFormatPipe, ImgFallbackDirective, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './product-card.component.html',
})
export class ProductCardComponent {
  readonly product = input.required<ProductSummary>();
  readonly wished = input<boolean>(false);
  readonly add = output<{ product: ProductSummary; variantId?: string }>();
  readonly wishlistToggle = output<ProductSummary>();

  protected readonly selectVariant = signal<string | null>(null);
  protected readonly selected = computed(() => this.selectVariant() ?? this.product().variants[0]?.id ?? null);
}
