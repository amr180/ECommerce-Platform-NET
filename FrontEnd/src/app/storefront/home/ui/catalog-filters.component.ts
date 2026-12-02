import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ProductListResult } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';

@Component({
  selector: 'app-catalog-filters',
  imports: [MoneyPipe, NumberFormatPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './catalog-filters.component.html',
})
export class CatalogFiltersComponent {
  readonly facets = input<ProductListResult['facets'] | undefined>(undefined);
  readonly note = input<ProductListResult['fulfillmentNote']>(undefined);
  readonly selectedCategories = input.required<string[]>();
  readonly maxPrice = input.required<number>();
  readonly inStockOnly = input.required<boolean>();
  readonly minRating = input.required<number>();
  readonly reset = output<void>();
  readonly toggleCategory = output<string>();
  readonly maxPriceChange = output<number>();
  readonly inStockChange = output<boolean>();
  readonly minRatingChange = output<number>();
}
