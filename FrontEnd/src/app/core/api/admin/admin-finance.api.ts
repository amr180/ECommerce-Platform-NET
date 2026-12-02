import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  FinanceOverview,
  FinanceQuery,
  FinanceStatementType,
  Reconciliation,
  Statement,
  TaxLiability,
  Trajectory,
  Treasury,
} from '../../models';
import { ApiClient } from '../api-client';

@Injectable({ providedIn: 'root' })
export class AdminFinanceApi {
  private readonly api = inject(ApiClient);

  overview(query: FinanceQuery): Observable<FinanceOverview> {
    return this.api.get('/admin/finance/overview', query);
  }
  statement(type: FinanceStatementType, query: FinanceQuery): Observable<Statement> {
    return this.api.get(`/admin/finance/statements/${type}`, query);
  }
  trajectory(query: FinanceQuery): Observable<Trajectory> {
    return this.api.get('/admin/finance/trajectory', query);
  }
  treasury(query: FinanceQuery): Observable<Treasury> {
    return this.api.get('/admin/finance/treasury', query);
  }
  reconciliation(query: FinanceQuery): Observable<Reconciliation> {
    return this.api.get('/admin/finance/reconciliation', query);
  }
  taxLiability(query: FinanceQuery): Observable<TaxLiability> {
    return this.api.get('/admin/finance/tax-liability', query);
  }
  autoMatch(): Observable<void> {
    return this.api.post('/admin/finance/reconciliation/auto-match');
  }
  scheduleClosing(query: FinanceQuery): Observable<void> {
    return this.api.post('/admin/finance/closing-runs', query);
  }
  lockPeriod(query: FinanceQuery): Observable<void> {
    return this.api.post('/admin/finance/period-locks', query);
  }
  exportLink(query: FinanceQuery, format: 'csv' | 'audit-package'): string {
    return this.api.link('/admin/finance/export', { ...query, format });
  }
}
