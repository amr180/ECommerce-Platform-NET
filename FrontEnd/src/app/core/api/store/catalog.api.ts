import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  DealsBlock,
  FaqItem,
  HomeHero,
  ProductDetail,
  ProductListResult,
  ProductQuery,
  RecentPurchase,
  Review,
  ReviewSummary,
} from '../../models';
import { ApiClient } from '../api-client';

/** Everything the storefront reads about products, content and reviews. */
@Injectable({ providedIn: 'root' })
export class CatalogApi {
  private readonly api = inject(ApiClient);

  products(query: ProductQuery): Observable<ProductListResult> {
    return this.api.get('/store/products', query);
  }
  product(slug: string): Observable<ProductDetail> {
    return this.api.get(`/store/products/${encodeURIComponent(slug)}`);
  }
  hero(): Observable<HomeHero> {
    return this.api.get('/store/home/hero');
  }
  deals(): Observable<DealsBlock> {
    return this.api.get('/store/deals');
  }
  featuredReviews(): Observable<Review[]> {
    return this.api.get('/store/reviews/featured');
  }
  productReviews(slug: string, page = 1): Observable<ReviewSummary> {
    return this.api.get(`/store/products/${encodeURIComponent(slug)}/reviews`, { page });
  }
  submitReview(slug: string, review: { rating: number; title?: string; body: string; orderNumber?: string }): Observable<void> {
    return this.api.post(`/store/products/${encodeURIComponent(slug)}/reviews`, review);
  }
  faqs(): Observable<FaqItem[]> {
    return this.api.get('/store/faqs');
  }
  recentPurchases(): Observable<RecentPurchase[]> {
    return this.api.get('/store/activity/recent-purchases');
  }
  subscribeNewsletter(email: string): Observable<void> {
    return this.api.post('/store/newsletter', { email });
  }
}
