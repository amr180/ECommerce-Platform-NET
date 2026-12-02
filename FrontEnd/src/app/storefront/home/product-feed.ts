import { computed, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { CatalogApi } from '@core/api/store/catalog.api';
import { ProductListResult, ProductQuery, ProductSummary } from '@core/models';

/**
 * Infinite product list ("Amazon style"): the first page replaces the list, every further page is
 * appended. A new query (filter, sort, search) cancels any in-flight request and starts over.
 * Plain signals + one subscription — no list is ever re-created, so rendered cards are reused (`track p.id`).
 */
export class ProductFeed {
  private query: ProductQuery = {};
  private nextPage = 1;
  private sub?: Subscription;
  private seen = new Set<string>();

  readonly items = signal<ProductSummary[]>([]);
  readonly total = signal(0);
  readonly facets = signal<ProductListResult['facets'] | undefined>(undefined);
  readonly note = signal<ProductListResult['fulfillmentNote']>(undefined);
  /** first page of a (new) query */
  readonly loading = signal(true);
  /** subsequent pages */
  readonly loadingMore = signal(false);
  readonly error = signal<unknown>(null);
  readonly hasMore = computed(() => this.items().length < this.total());

  constructor(
    private readonly api: CatalogApi,
    private readonly pageSize: number,
  ) {}

  reset(query: ProductQuery): void {
    this.sub?.unsubscribe();
    this.query = query;
    this.nextPage = 1;
    this.seen = new Set();
    this.error.set(null);
    this.loading.set(true);
    this.loadingMore.set(false);
    this.fetch(true);
  }

  loadMore(): void {
    if (this.loading() || this.loadingMore() || !this.hasMore()) return;
    this.loadingMore.set(true);
    this.error.set(null);
    this.fetch(false);
  }

  retry(): void {
    if (this.items().length === 0) this.reset(this.query);
    else {
      this.loadingMore.set(true);
      this.error.set(null);
      this.fetch(false);
    }
  }

  private fetch(first: boolean): void {
    this.sub?.unsubscribe();
    this.sub = this.api.products({ ...this.query, page: this.nextPage, pageSize: this.pageSize }).subscribe({
      next: (res) => {
        // drop duplicates if the catalog shifted between two page requests
        const fresh = res.items.filter((p) => !this.seen.has(p.id));
        fresh.forEach((p) => this.seen.add(p.id));
        this.items.update((cur) => (first ? fresh : [...cur, ...fresh]));
        this.total.set(res.total);
        if (first) {
          this.facets.set(res.facets);
          this.note.set(res.fulfillmentNote);
        }
        this.nextPage = res.page + 1;
        this.loading.set(false);
        this.loadingMore.set(false);
      },
      error: (e) => {
        this.error.set(e);
        this.loading.set(false);
        this.loadingMore.set(false);
      },
    });
  }

  destroy(): void {
    this.sub?.unsubscribe();
  }
}
