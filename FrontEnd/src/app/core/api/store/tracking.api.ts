import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AlertPreferences, TrackingDetails } from '../../models';
import { ApiClient } from '../api-client';

@Injectable({ providedIn: 'root' })
export class TrackingApi {
  private readonly api = inject(ApiClient);

  /** `contact` (email or phone on the order) is required for guests, ignored for the order owner. */
  details(orderNumber: string, contact?: string): Observable<TrackingDetails> {
    return this.api.get(`/store/orders/${encodeURIComponent(orderNumber)}/tracking`, { contact });
  }
  saveAlerts(orderNumber: string, prefs: AlertPreferences): Observable<void> {
    return this.api.put(`/store/orders/${orderNumber}/alerts`, prefs);
  }
  setDeliveryInstruction(orderNumber: string, instruction: string): Observable<void> {
    return this.api.put(`/store/orders/${orderNumber}/delivery-instructions`, { instruction });
  }
  sendCourierNote(orderNumber: string, note: string): Observable<void> {
    return this.api.post(`/store/orders/${orderNumber}/courier-notes`, { note });
  }
  requestAddressChange(orderNumber: string, requestedAddress: string): Observable<void> {
    return this.api.post(`/store/orders/${orderNumber}/address-change-requests`, { requestedAddress });
  }
  reportDelay(orderNumber: string, details: string): Observable<void> {
    return this.api.post(`/store/orders/${orderNumber}/delay-reports`, { details });
  }
  acceptUpsell(orderNumber: string): Observable<void> {
    return this.api.post(`/store/orders/${orderNumber}/upsell`);
  }
  invoiceLink(orderNumber: string): string {
    return this.api.link(`/store/orders/${orderNumber}/invoice`);
  }
}
