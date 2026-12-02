import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { AdminInventoryApi } from '@core/api/admin/admin-inventory.api';
import { AdminOrdersApi } from '@core/api/admin/admin-orders.api';
import { AnalyticsApi } from '@core/api/admin/analytics.api';
import { errorMessage } from '@core/http/api.interceptors';
import { AnalyticsRange } from '@core/models';
import { ToastService } from '@shared/services/toast.service';
import { ErrorStateComponent } from '@shared/ui';
import { SystemStatusStore } from '../layout/system-status.store';
import { CapacityCardComponent } from './ui/capacity-card.component';
import { DashboardHeaderComponent } from './ui/dashboard-header.component';
import { DepletionCardComponent } from './ui/depletion-card.component';
import { FunnelCardComponent } from './ui/funnel-card.component';
import { KpiCardsComponent } from './ui/kpi-cards.component';
import { LiveOrdersCardComponent } from './ui/live-orders-card.component';
import { RevenueCardComponent } from './ui/revenue-card.component';

/** Smart container: owns the data, hands plain inputs to the presentational cards in ./ui. */
@Component({
  selector: 'app-dashboard-page',
  imports: [
    DashboardHeaderComponent,
    KpiCardsComponent,
    RevenueCardComponent,
    FunnelCardComponent,
    LiveOrdersCardComponent,
    DepletionCardComponent,
    CapacityCardComponent,
    ErrorStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.page.html',
})
export class DashboardPage {
  private readonly analytics = inject(AnalyticsApi);
  private readonly ordersApi = inject(AdminOrdersApi);
  private readonly inventory = inject(AdminInventoryApi);
  private readonly toast = inject(ToastService);

  protected readonly status = inject(SystemStatusStore).status;
  protected readonly range = signal<AnalyticsRange>('30d');

  protected readonly overview = rxResource({ params: () => this.range(), stream: ({ params }) => this.analytics.overview(params) });
  protected readonly revenue = rxResource({ params: () => this.range(), stream: ({ params }) => this.analytics.revenue(params) });
  protected readonly orders = rxResource({ stream: () => this.ordersApi.list({ pageSize: 4, status: 'all' }) });
  protected readonly alerts = rxResource({ stream: () => this.inventory.alerts(3) });
  protected readonly hubs = rxResource({ stream: () => this.inventory.hubs() });

  protected readonly exportHref = computed(() => this.analytics.exportLink(this.range()));
  protected readonly failed = computed(() => this.overview.error() ?? this.revenue.error() ?? this.orders.error());

  protected reloadAll(): void {
    [this.overview, this.revenue, this.orders, this.alerts, this.hubs, this.status].forEach((r) => r.reload());
  }

  protected reorder(itemId: string): void {
    this.inventory.createPurchaseOrder({ itemIds: [itemId] }).subscribe({
      next: (po) => this.toast.success('Purchase order created', po.reference),
      error: (e) => this.toast.error('Could not create the purchase order', errorMessage(e)),
    });
  }
}
