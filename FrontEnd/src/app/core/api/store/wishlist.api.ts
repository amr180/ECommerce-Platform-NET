import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ProductSummary } from '../../models';
import { ApiClient } from '../api-client';

@Injectable({ providedIn: 'root' })
export class WishlistApi {
  private readonly api = inject(ApiClient);
  ids(): Observable<string[]> {
    return this.api.get('/store/wishlist');
  }
  products(): Observable<ProductSummary[]> {
    return this.api.get('/store/wishlist/products');
  }
  add(productId: string): Observable<void> {
    return this.api.put(`/store/wishlist/${productId}`);
  }
  remove(productId: string): Observable<void> {
    return this.api.delete(`/store/wishlist/${productId}`);
  }
}
