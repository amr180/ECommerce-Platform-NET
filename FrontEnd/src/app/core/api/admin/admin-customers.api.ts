import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  CreateCustomerRequest,
  CustomerEmailRequest,
  CustomerProfile,
  CustomersPage,
  CustomersQuery,
  CustomersSummary,
  StoreCreditRequest,
} from '../../models';
import { ApiClient } from '../api-client';

@Injectable({ providedIn: 'root' })
export class AdminCustomersApi {
  private readonly api = inject(ApiClient);

  summary(): Observable<CustomersSummary> {
    return this.api.get('/admin/customers/summary');
  }
  list(query: CustomersQuery): Observable<CustomersPage> {
    return this.api.get('/admin/customers', query);
  }
  profile(id: string): Observable<CustomerProfile> {
    return this.api.get(`/admin/customers/${id}`);
  }
  create(request: CreateCustomerRequest): Observable<CustomerProfile> {
    return this.api.post('/admin/customers', request);
  }
  issueCredit(id: string, request: StoreCreditRequest): Observable<void> {
    return this.api.post(`/admin/customers/${id}/store-credit`, request);
  }
  sendEmail(id: string, request: CustomerEmailRequest): Observable<void> {
    return this.api.post(`/admin/customers/${id}/emails`, request);
  }
  upgradeTier(id: string): Observable<CustomerProfile> {
    return this.api.post(`/admin/customers/${id}/tier-upgrade`);
  }
  exportLink(query: CustomersQuery): string {
    return this.api.link('/admin/customers/export', { ...query, format: 'csv' });
  }
}
