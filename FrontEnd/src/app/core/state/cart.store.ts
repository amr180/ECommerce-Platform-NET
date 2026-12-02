import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { CartApi } from '../api/store/cart.api';
import { AddToCartRequest, Cart } from '../models';

/**
 * Single source of truth for the shopping cart. Every mutation goes to the API and the
 * returned cart replaces the local state, so totals/discounts always come from the backend.
 */
@Injectable({ providedIn: 'root' })
export class CartStore {
  private readonly api = inject(CartApi);

  private readonly _cart = signal<Cart | null>(null);
  readonly cart = this._cart.asReadonly();
  readonly loading = signal(false);
  readonly error = signal<unknown>(null);
  readonly count = computed(() => this._cart()?.itemCount ?? 0);

  refresh(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.get().subscribe({
      next: (c) => { this._cart.set(c); this.loading.set(false); },
      error: (e) => { this.error.set(e); this.loading.set(false); },
    });
  }

  add(request: AddToCartRequest): Observable<Cart> {
    return this.apply(this.api.addItem(request));
  }
  setQuantity(itemId: string, quantity: number): Observable<Cart> {
    return this.apply(this.api.setQuantity(itemId, quantity));
  }
  remove(itemId: string): Observable<Cart> {
    return this.apply(this.api.removeItem(itemId));
  }
  applyCoupon(code: string): Observable<Cart> {
    return this.apply(this.api.applyCoupon(code));
  }
  removeCoupon(): Observable<Cart> {
    return this.apply(this.api.removeCoupon());
  }
  setShippingMethod(code: string): Observable<Cart> {
    return this.apply(this.api.setShippingMethod(code));
  }
  setShippingAddress(address: Parameters<CartApi['setShippingAddress']>[0]): Observable<Cart> {
    return this.apply(this.api.setShippingAddress(address));
  }
  applyStoreCredit(): Observable<Cart> {
    return this.apply(this.api.applyStoreCredit());
  }
  clearLocal(): void {
    this._cart.set(null);
  }

  private apply(request: Observable<Cart>): Observable<Cart> {
    return request.pipe(tap((c) => this._cart.set(c)));
  }
}
