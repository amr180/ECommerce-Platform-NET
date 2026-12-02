import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  AccountOrdersPage,
  AccountOrdersQuery,
  AccountProfile,
  Address,
  PaymentCard,
  RegisterWarrantyRequest,
  Warranty,
} from '../../models';
import { ApiClient } from '../api-client';

/** The signed-in customer's own data. */
@Injectable({ providedIn: 'root' })
export class AccountApi {
  private readonly api = inject(ApiClient);

  profile(): Observable<AccountProfile> {
    return this.api.get('/store/account');
  }
  orders(query: AccountOrdersQuery): Observable<AccountOrdersPage> {
    return this.api.get('/store/account/orders', query);
  }
  buyAgain(orderNumber: string): Observable<void> {
    return this.api.post(`/store/account/orders/${orderNumber}/buy-again`);
  }
  startReturn(orderNumber: string, reason: string): Observable<void> {
    return this.api.post(`/store/account/orders/${orderNumber}/returns`, { reason });
  }
  warrantyClaim(orderNumber: string, description: string): Observable<void> {
    return this.api.post(`/store/account/orders/${orderNumber}/warranty-claims`, { description });
  }
  cancelOrder(orderNumber: string): Observable<void> {
    return this.api.post(`/store/account/orders/${orderNumber}/cancel`);
  }
  contactSupport(orderNumber: string, message: string): Observable<void> {
    return this.api.post('/store/support/tickets', { orderNumber, message });
  }
  invoiceLink(orderNumber: string): string {
    return this.api.link(`/store/orders/${orderNumber}/invoice`);
  }

  addresses(): Observable<Address[]> {
    return this.api.get('/store/account/addresses');
  }
  saveAddress(address: Address): Observable<Address> {
    return address.id
      ? this.api.put(`/store/account/addresses/${address.id}`, address)
      : this.api.post('/store/account/addresses', address);
  }
  deleteAddress(id: string): Observable<void> {
    return this.api.delete(`/store/account/addresses/${id}`);
  }

  paymentMethods(): Observable<PaymentCard[]> {
    return this.api.get('/store/account/payment-methods');
  }
  makeDefaultPaymentMethod(id: string): Observable<void> {
    return this.api.put(`/store/account/payment-methods/${id}/default`);
  }
  deletePaymentMethod(id: string): Observable<void> {
    return this.api.delete(`/store/account/payment-methods/${id}`);
  }

  warranties(): Observable<Warranty[]> {
    return this.api.get('/store/account/warranties');
  }
  registerWarranty(request: RegisterWarrantyRequest): Observable<Warranty> {
    return this.api.post('/store/account/warranties', request);
  }

  redeemPerk(perkId: string): Observable<void> {
    return this.api.post('/store/account/loyalty/redeem', { perkId });
  }
}
