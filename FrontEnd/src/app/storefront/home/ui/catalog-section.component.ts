import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ProductListResult, ProductSort, ProductSummary } from '@core/models';
import { InfiniteScrollDirective } from '@shared/directives/infinite-scroll.directive';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { EmptyStateComponent, ErrorStateComponent, SkeletonComponent } from '@shared/ui';
import { CatalogFiltersComponent } from './catalog-filters.component';
import { ProductCardComponent } from './product-card.component';

export interface CatalogFilterState {
  categories: string[];
  maxPrice: number;
  inStockOnly: boolean;
  minRating: number;
  sort: ProductSort;
}

/** "Full Engineered Catalog": header + sort, filter sidebar and the product grid. */
@Component({
  selector: 'app-catalog-section',
  imports: [CatalogFiltersComponent, ProductCardComponent, InfiniteScrollDirective, EmptyStateComponent, ErrorStateComponent, SkeletonComponent, NumberFormatPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <section id="catalog" class="w-full py-space-xl bg-surface-container-low scroll-mt-32">
      <div class="max-w-7xl mx-auto px-gutter">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-space-md mb-space-lg">
          <div>
            <span class="font-label-code text-label-code text-secondary font-bold uppercase tracking-wider">{{ heading() }}</span>
            <h2 class="font-headline-lg text-headline-lg font-bold text-primary tracking-tight mt-1">Full Engineered Catalog</h2>
            <p class="font-body-md text-body-md text-on-surface-variant mt-1">
              Showing <strong class="text-primary font-tabular-data">{{ total() | num }}</strong> premium products
            </p>
          </div>
          <label class="flex items-center gap-space-xs font-body-md text-on-surface-variant">
            Sort by:
            <select class="h-9 pl-space-sm pr-8 bg-surface-container-lowest text-on-surface rounded-1rem border-0 shadow-[0_1px_4px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-1 focus:ring-primary" (change)="sortChange.emit($any($event.target).value)">
              @for (o of sorts; track o.value) {
                <option [value]="o.value" [selected]="o.value === filters().sort">{{ o.label }}</option>
              }
            </select>
          </label>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          <app-catalog-filters
            [facets]="facets()"
            [note]="note()"
            [selectedCategories]="filters().categories"
            [maxPrice]="effectiveMaxPrice()"
            [inStockOnly]="filters().inStockOnly"
            [minRating]="filters().minRating"
            (reset)="reset.emit()"
            (toggleCategory)="toggleCategory.emit($event)"
            (maxPriceChange)="maxPriceChange.emit($event)"
            (inStockChange)="inStockChange.emit($event)"
            (minRatingChange)="minRatingChange.emit($event)"
          />

          <div class="lg:col-span-9 flex flex-col gap-space-md">
            @if (error() && items().length === 0) {
              <app-error-state [error]="error()" (retry)="retry.emit()" />
            } @else if (loading()) {
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
                @for (i of skeletons; track i) { <app-skeleton height="26rem" /> }
              </div>
            } @else if (items().length === 0) {
              <app-empty-state icon="search_off" title="No products match your filters" hint="Try removing a filter or searching for something else." />
            } @else {
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
                @for (p of items(); track p.id) {
                  <app-product-card [product]="p" [wished]="wishlistIds().has(p.id)" (add)="add.emit($event)" (wishlistToggle)="wishlistToggle.emit($event)" />
                }
                @if (loadingMore()) {
                  @for (i of skeletons; track i) { <app-skeleton height="26rem" /> }
                }
              </div>

              @if (error()) {
                <div class="flex flex-col items-center gap-space-xs py-space-md text-on-surface-variant">
                  <span>We could not load more products.</span>
                  <button type="button" class="h-9 px-space-md rounded-1rem bg-primary text-on-primary font-body-md font-medium" (click)="retry.emit()">Try again</button>
                </div>
              } @else if (hasMore() && !loadingMore()) {
                <!-- sentinel: re-created after every page so it fires again while the list is still short -->
                <div appInfiniteScroll (reached)="loadMore.emit()" class="h-px w-full" aria-hidden="true"></div>
              } @else if (!hasMore()) {
                <p class="text-center font-body-md text-on-surface-variant py-space-md">
                  You have seen all <strong class="font-tabular-data text-primary">{{ total() | num }}</strong> products.
                </p>
              }
            }
          </div>
        </div>
      </div>
    </section>
  `,
})
export class CatalogSectionComponent {
  readonly items = input.required<ProductSummary[]>();
  readonly total = input(0);
  readonly facets = input<ProductListResult['facets'] | undefined>();
  readonly note = input<ProductListResult['fulfillmentNote']>();
  readonly loading = input(false);
  readonly loadingMore = input(false);
  readonly hasMore = input(false);
  readonly error = input<unknown>();
  readonly filters = input.required<CatalogFilterState>();
  readonly heading = input('Apex Verified Hardware');
  readonly wishlistIds = input<ReadonlySet<string>>(new Set());

  readonly sortChange = output<ProductSort>();
  readonly reset = output<void>();
  readonly toggleCategory = output<string>();
  readonly maxPriceChange = output<number>();
  readonly inStockChange = output<boolean>();
  readonly minRatingChange = output<number>();
  readonly loadMore = output<void>();
  readonly add = output<{ product: ProductSummary; variantId?: string }>();
  readonly wishlistToggle = output<ProductSummary>();
  readonly retry = output<void>();

  protected readonly skeletons = [1, 2, 3];
  protected readonly sorts: { value: ProductSort; label: string }[] = [
    { value: 'featured', label: 'Featured / Highest Rated' },
    { value: 'price-asc', label: 'Price: Low to High' },
    { value: 'price-desc', label: 'Price: High to Low' },
    { value: 'scarcity', label: 'Inventory Scarcity' },
  ];
  /** slider shows the API's max until the shopper moves it */
  protected readonly effectiveMaxPrice = computed(() => this.filters().maxPrice || this.facets()?.priceRange.max || 0);
}
