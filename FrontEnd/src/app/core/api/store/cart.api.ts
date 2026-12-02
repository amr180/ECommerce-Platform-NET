import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Address, AddToCartRequest, Cart, CardTokenizeRequest, PlaceOrderRequest, PlaceOrderResult } from '../../models';
import { ApiClient } from '../api-client';

/** Server side cart (guest carts are tracked by the API with a cookie) + checkout. */
@Injectable({ providedIn: 'root' })
export class CartApi {
  private readonly api = inject(ApiClient);

  get(): Observable<Cart> {
    return this.api.get('/store/cart');
  }
  addItem(request: AddToCartRequest): Observable<Cart> {
    return this.api.post('/store/cart/items', request);
  }
  setQuantity(itemId: string, quantity: number): Observable<Cart> {
    return this.api.patch(`/store/cart/items/${itemId}`, { quantity });
  }
  removeItem(itemId: string): Observable<Cart> {
    return this.api.delete(`/store/cart/items/${itemId}`);
  }
  applyCoupon(code: string): Observable<Cart> {
    return this.api.put('/store/cart/coupon', { code });
  }
  removeCoupon(): Observable<Cart> {
    return this.api.delete('/store/cart/coupon');
  }
  setShippingAddress(address: Address): Observable<Cart> {
    return this.api.put('/store/cart/shipping-address', address);
  }
  setShippingMethod(code: string): Observable<Cart> {
    return this.api.put('/store/cart/shipping-method', { code });
  }
  applyStoreCredit(): Observable<Cart> {
    return this.api.post('/store/cart/store-credit');
  }
  tokenizeCard(card: CardTokenizeRequest): Observable<{ token: string }> {
    return this.api.post('/store/payments/tokenize', card);
  }
  placeOrder(request: PlaceOrderRequest): Observable<PlaceOrderResult> {
    return this.api.post('/store/checkout', request);
  }
}
