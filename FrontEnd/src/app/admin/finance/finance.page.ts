import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { AdminFinanceApi } from '@core/api/admin/admin-finance.api';
import { StoreConfigService } from '@core/config/store-config.service';
import { errorMessage } from '@core/http/api.interceptors';
import { FinanceStatementType } from '@core/models';
import { DialogService } from '@shared/services/dialog.service';
import { ToastService } from '@shared/services/toast.service';
import { ErrorStateComponent } from '@shared/ui';
import { ClosingBannerComponent } from './ui/closing-banner.component';
import { FinanceHeaderComponent } from './ui/finance-header.component';
import { FinanceKpisComponent } from './ui/finance-kpis.component';
import { FinanceTab, FinanceTabsComponent } from './ui/finance-tabs.component';
import { ReconciliationCardComponent } from './ui/reconciliation-card.component';
import { StatementTableComponent } from './ui/statement-table.component';
import { TaxLiabilityCardComponent } from './ui/tax-liability-card.component';
import { TrajectoryCardComponent } from './ui/trajectory-card.component';
import { TreasuryCardComponent } from './ui/treasury-card.component';

@Component({
  selector: 'app-finance-page',
  imports: [
    FinanceHeaderComponent,
    FinanceKpisComponent,
    FinanceTabsComponent,
    StatementTableComponent,
    TrajectoryCardComponent,
    TreasuryCardComponent,
    ReconciliationCardComponent,
    TaxLiabilityCardComponent,
    ClosingBannerComponent,
    ErrorStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './finance.page.html',
})
export class FinancePage {
  private readonly api = inject(AdminFinanceApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);
  protected readonly config = inject(StoreConfigService);

  // URL state: ?period=2024-q3&currency=EUR&tab=cashflow
  readonly periodParam = input<string | undefined>(undefined, { alias: 'period' });
  readonly currencyParam = input<string | undefined>(undefined, { alias: 'currency' });
  readonly tabParam = input<string | undefined>(undefined, { alias: 'tab' });

  protected readonly currency = computed(() => this.currencyParam() ?? this.config.currency());
  protected readonly tab = computed<FinanceTab>(() => (this.tabParam() as FinanceTab | undefined) ?? 'pnl');
  private readonly query = computed(() => ({ period: this.periodParam(), currency: this.currency() }));

  protected readonly statementType = computed<FinanceStatementType>(() =>
    this.tab() === 'cashflow' ? 'cashflow' : this.tab() === 'unit-economics' ? 'unit-economics' : 'pnl',
  );

  protected readonly overview = rxResource({ params: () => this.query(), stream: ({ params }) => this.api.overview(params) });
  protected readonly statement = rxResource({
    params: () => ({ type: this.statementType(), query: this.query() }),
    stream: ({ params }) => this.api.statement(params.type, params.query),
  });
  protected readonly trajectory = rxResource({ params: () => this.query(), stream: ({ params }) => this.api.trajectory(params) });
  protected readonly treasury = rxResource({ params: () => this.query(), stream: ({ params }) => this.api.treasury(params) });
  protected readonly reconciliation = rxResource({ params: () => this.query(), stream: ({ params }) => this.api.reconciliation(params) });
  protected readonly tax = rxResource({ params: () => this.query(), stream: ({ params }) => this.api.taxLiability(params) });

  protected readonly auditHref = computed(() => this.api.exportLink(this.query(), 'audit-package'));
  protected readonly csvHref = computed(() => this.api.exportLink(this.query(), 'csv'));

  private go(params: Record<string, string | null>): void {
    void this.router.navigate([], { queryParams: params, queryParamsHandling: 'merge' });
  }
  protected setCurrency(c: string): void { this.go({ currency: c }); }
  protected setPeriod(p: string): void { this.go({ period: p }); }
  protected setTab(t: FinanceTab): void {
    if (t === 'tax' || t === 'reconciliation') {
      document.getElementById(t === 'tax' ? 'tax' : 'reconciliation')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    this.go({ tab: t === 'pnl' ? null : t });
  }

  protected reload(): void {
    [this.overview, this.statement, this.trajectory, this.treasury, this.reconciliation, this.tax].forEach((r) => r.reload());
  }

  protected autoMatch(): void {
    this.api.autoMatch().subscribe({
      next: () => { this.toast.success('Auto-match started'); this.reconciliation.reload(); },
      error: (e) => this.toast.error('Auto-match failed', errorMessage(e)),
    });
  }
  protected schedule(): void {
    this.api.scheduleClosing(this.query()).subscribe({
      next: () => this.toast.success('Closing run scheduled'),
      error: (e) => this.toast.error('Could not schedule the closing run', errorMessage(e)),
    });
  }
  protected async lock(): Promise<void> {
    if (!(await this.dialogs.confirm({ title: 'Lock this period?', message: 'No further postings are allowed once the period is locked.', confirmLabel: 'Lock period', danger: true }))) return;
    this.api.lockPeriod(this.query()).subscribe({
      next: () => { this.toast.success('Period locked'); this.overview.reload(); },
      error: (e) => this.toast.error('Could not lock the period', errorMessage(e)),
    });
  }
}
