import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AnalyticsRange, DashboardOverview, RevenueSeries } from '../../models';
import { ApiClient } from '../api-client';

@Injectable({ providedIn: 'root' })
export class AnalyticsApi {
  private readonly api = inject(ApiClient);

  overview(range: AnalyticsRange): Observable<DashboardOverview> {
    return this.api.get('/admin/analytics/overview', { range });
  }
  revenue(range: AnalyticsRange): Observable<RevenueSeries> {
    return this.api.get('/admin/analytics/revenue', { range });
  }
  exportLink(range: AnalyticsRange): string {
    return this.api.link('/admin/analytics/export', { range, format: 'csv' });
  }
}
