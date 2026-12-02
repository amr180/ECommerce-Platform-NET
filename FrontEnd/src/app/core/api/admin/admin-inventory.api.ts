import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  HubNetwork,
  InboundBoard,
  InventoryPage,
  InventoryQuery,
  InventorySummary,
  MovementEntry,
  PurchaseOrderRequest,
  StockAdjustRequest,
  StockAlert,
  TransferRequest,
} from '../../models';
import { ApiClient } from '../api-client';

@Injectable({ providedIn: 'root' })
export class AdminInventoryApi {
  private readonly api = inject(ApiClient);

  summary(): Observable<InventorySummary> {
    return this.api.get('/admin/inventory/summary');
  }
  items(query: InventoryQuery): Observable<InventoryPage> {
    return this.api.get('/admin/inventory/items', query);
  }
  hubs(): Observable<HubNetwork> {
    return this.api.get('/admin/inventory/hubs');
  }
  inbound(): Observable<InboundBoard> {
    return this.api.get('/admin/inventory/inbound');
  }
  alerts(limit = 3): Observable<StockAlert[]> {
    return this.api.get('/admin/inventory/alerts', { limit });
  }
  movements(itemId: string): Observable<MovementEntry[]> {
    return this.api.get(`/admin/inventory/items/${itemId}/movements`);
  }
  adjust(itemId: string, request: StockAdjustRequest): Observable<void> {
    return this.api.post(`/admin/inventory/items/${itemId}/adjust`, request);
  }
  createPurchaseOrder(request: PurchaseOrderRequest): Observable<{ reference: string }> {
    return this.api.post('/admin/inventory/purchase-orders', request);
  }
  transfer(request: TransferRequest): Observable<void> {
    return this.api.post('/admin/inventory/transfers', request);
  }
  setSafetyMin(itemIds: string[], safetyMin: number): Observable<void> {
    return this.api.post('/admin/inventory/items/safety-min', { itemIds, safetyMin });
  }
  importCsv(file: File): Observable<{ imported: number }> {
    const form = new FormData();
    form.append('file', file);
    return this.api.upload('/admin/inventory/import', form);
  }
  exportLink(query: InventoryQuery): string {
    return this.api.link('/admin/inventory/export', { ...query, format: 'xlsx' });
  }
}
