import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, Validators } from '@angular/forms';
import { map, startWith } from 'rxjs';
import { Router, RouterLink } from '@angular/router';
import { CartApi } from '@core/api/store/cart.api';
import { AuthService } from '@core/auth/auth.service';
import { StoreConfigService } from '@core/config/store-config.service';
import { errorMessage } from '@core/http/api.interceptors';
import { Address, CartItem, PaymentMethodCode } from '@core/models';
import { CartStore } from '@core/state/cart.store';
import { ToastService } from '@shared/services/toast.service';
import { CountdownComponent, ErrorStateComponent, SkeletonComponent } from '@shared/ui';
import { CartCouponComponent } from './ui/cart-coupon.component';
import { CartItemsComponent } from './ui/cart-items.component';
import { OrderSummaryComponent } from './ui/order-summary.component';
import { PaymentSectionComponent } from './ui/payment-section.component';
import { ShippingSectionComponent } from './ui/shipping-section.component';

@Component({
  selector: 'app-cart-page',
  imports: [RouterLink, CartItemsComponent, CartCouponComponent, ShippingSectionComponent, PaymentSectionComponent, OrderSummaryComponent, CountdownComponent, ErrorStateComponent, SkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cart.page.html',
})
export class CartPage {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly api = inject(CartApi);
  private readonly config = inject(StoreConfigService);
  protected readonly auth = inject(AuthService);
  protected readonly store = inject(CartStore);

  protected readonly busy = signal(false);
  protected readonly placing = signal(false);
  protected readonly method = signal<PaymentMethodCode>('card');
  private readonly savedCardId = signal<string | null>(null);

  protected readonly address = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    line1: ['', Validators.required],
    city: ['', Validators.required],
    state: ['', Validators.required],
    postalCode: ['', Validators.required],
  });
  protected readonly card = this.fb.nonNullable.group({
    number: ['', [Validators.required, Validators.minLength(12)]],
    holder: ['', Validators.required],
    expiry: ['', [Validators.required, Validators.pattern(/^\d{2}\s?\/\s?\d{2}$/)]],
    cvc: ['', [Validators.required, Validators.minLength(3)]],
    save: [false],
  });

  // Reactive-forms validity is not a signal: mirror it so computed() values below stay in sync with typing.
  private readonly addressValid = toSignal(this.address.statusChanges.pipe(map((s) => s === 'VALID'), startWith(this.address.valid)), { requireSync: true });
  private readonly cardValid = toSignal(this.card.statusChanges.pipe(map((s) => s === 'VALID'), startWith(this.card.valid)), { requireSync: true });

  protected readonly steps = computed(() => {
    const c = this.store.cart();
    const hasItems = (c?.itemCount ?? 0) > 0;
    const shipped = this.addressValid() && !!c?.selectedShippingMethod;
    return [
      { n: 1, label: `Items (${c?.itemCount ?? 0})`, state: hasItems ? 'done' : 'current' },
      { n: 2, label: 'Dispatch', state: !hasItems ? 'todo' : shipped ? 'done' : 'current' },
      { n: 3, label: 'Payment', state: shipped ? 'current' : 'todo' },
    ];
  });

  protected readonly canOrder = computed(() => {
    const c = this.store.cart();
    if (!c || c.itemCount === 0 || !c.selectedShippingMethod) return false;
    if (!this.addressValid()) return false;
    return this.method() !== 'card' || !!this.savedCardId() || this.cardValid();
  });

  constructor() {
    this.store.refresh();
    // fill the address form once from the cart (server) value
    effect(() => {
      const addr = this.store.cart()?.shippingAddress;
      if (addr && this.address.pristine) this.address.patchValue(addr);
    });
  }

  private run<T>(source: import('rxjs').Observable<T>, errorTitle: string, ok?: (v: T) => void): void {
    this.busy.set(true);
    source.subscribe({
      next: (v) => { this.busy.set(false); ok?.(v); },
      error: (e) => { this.busy.set(false); this.toast.error(errorTitle, errorMessage(e)); },
    });
  }

  protected setQuantity(e: { item: CartItem; quantity: number }): void {
    this.run(this.store.setQuantity(e.item.id, e.quantity), 'Could not update the quantity');
  }
  protected remove(item: CartItem): void {
    this.run(this.store.remove(item.id), 'Could not remove the item');
  }
  protected addSuggestion(productId: string): void {
    this.run(this.store.add({ productId, quantity: 1 }), 'Could not add the item');
  }
  protected applyCoupon(code: string): void {
    if (!code) return;
    this.run(this.store.applyCoupon(code), 'Coupon not accepted', () => this.toast.success('Coupon applied'));
  }
  protected removeCoupon(): void {
    this.run(this.store.removeCoupon(), 'Could not remove the coupon');
  }
  protected selectMethod(code: string): void {
    this.run(this.store.setShippingMethod(code), 'Could not change the shipping tier');
  }
  protected pickSaved(id: string): void {
    const a = this.store.cart()?.savedAddresses.find((x) => x.id === id);
    if (!a) return;
    this.address.patchValue(a);
    this.saveAddress();
  }
  /** Sends the address to the API when the form is complete, so tax & shipping prices refresh. */
  protected saveAddress(): void {
    if (this.address.invalid) return;
    const countryCode = this.store.cart()?.shippingAddress?.countryCode ?? this.config.config()?.defaultCountryCode ?? 'US';
    const addr: Address = { ...this.address.getRawValue(), countryCode };
    this.run(this.store.setShippingAddress(addr), 'Could not save the address');
  }

  protected async placeOrder(): Promise<void> {
    const cart = this.store.cart();
    if (!cart || !this.canOrder()) return;
    if (!this.auth.isAuthenticated()) return void this.router.navigate(['/login'], { queryParams: { returnUrl: '/cart' } });
    this.placing.set(true);
    try {
      const countryCode = cart.shippingAddress?.countryCode ?? this.config.config()?.defaultCountryCode ?? 'US';
      const method = this.method();
      let token: string | undefined;
      if (method === 'card' && !this.savedCardId()) {
        const c = this.card.getRawValue();
        const res = await firstValue(this.api.tokenizeCard({ number: c.number.replace(/\s/g, ''), holderName: c.holder, expiry: c.expiry.replace(/\s/g, ''), cvc: c.cvc }));
        token = res.token;
      }
      const result = await firstValue(
        this.api.placeOrder({
          shippingAddress: { ...this.address.getRawValue(), countryCode },
          shippingMethodCode: cart.selectedShippingMethod!,
          payment: { method, token, savedCardId: this.savedCardId() ?? undefined, savePaymentMethod: method === 'card' ? this.card.getRawValue().save : undefined },
        }),
      );
      this.card.reset();
      this.store.clearLocal();
      this.store.refresh();
      if (result.redirectUrl) window.location.assign(result.redirectUrl);
      else await this.router.navigate(['/orders', result.orderNumber, 'tracking']);
    } catch (e) {
      this.toast.error('Payment failed', errorMessage(e));
    } finally {
      this.placing.set(false);
    }
  }
  protected setSavedCard(id: string): void {
    this.savedCardId.set(id || null);
  }
}

function firstValue<T>(obs: import('rxjs').Observable<T>): Promise<T> {
  return new Promise((resolve, reject) => obs.subscribe({ next: resolve, error: reject }));
}
