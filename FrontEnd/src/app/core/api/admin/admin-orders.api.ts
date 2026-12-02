import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  BatchLabelRequest,
  LabelOptions,
  LabelQueueItem,
  OrdersPage,
  OrdersQuery,
  OrdersSummary,
} from '../../models';
import { ApiClient } from '../api-client';

@Injectable({ providedIn: 'root' })
export class AdminOrdersApi {
  private readonly api = inject(ApiClient);

  summary(): Observable<OrdersSummary> {
    return this.api.get('/admin/orders/summary');
  }
  list(query: OrdersQuery): Observable<OrdersPage> {
    return this.api.get('/admin/orders', query);
  }
  labelOptions(): Observable<LabelOptions> {
    return this.api.get('/admin/orders/label-options');
  }
  queueItem(orderId: string): Observable<LabelQueueItem> {
    return this.api.get(`/admin/orders/${orderId}/label-preview`);
  }
  createLabel(orderId: string): Observable<LabelQueueItem> {
    return this.api.post(`/admin/orders/${orderId}/label`);
  }
  printBatch(request: BatchLabelRequest): Observable<{ downloadUrl?: string }> {
    return this.api.post('/admin/orders/labels/batch', request);
  }
  hold(orderId: string, reason?: string): Observable<void> {
    return this.api.post(`/admin/orders/${orderId}/hold`, { reason });
  }
  release(orderId: string): Observable<void> {
    return this.api.post(`/admin/orders/${orderId}/release`);
  }
  voidAndBlacklist(orderId: string): Observable<void> {
    return this.api.post(`/admin/orders/${orderId}/void`);
  }
  invoiceLink(orderId: string): string {
    return this.api.link(`/admin/orders/${orderId}/invoice`);
  }
  dossierLink(orderId: string): string {
    return this.api.link(`/admin/orders/${orderId}/fraud-dossier`);
  }
  exportLink(query: OrdersQuery): string {
    return this.api.link('/admin/orders/export', { ...query, format: 'csv' });
  }
}
