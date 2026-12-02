import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { interval } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AdminOrdersApi } from '@core/api/admin/admin-orders.api';
import { errorMessage } from '@core/http/api.interceptors';
import { LabelQueueItem, OrderRowAction, OrderStatusFilter, OrderSummary } from '@core/models';
import { DialogService } from '@shared/services/dialog.service';
import { ToastService } from '@shared/services/toast.service';
import { ErrorStateComponent } from '@shared/ui';
import { BatchLabelWidgetComponent } from './ui/batch-label-widget.component';
import { OrdersHeaderComponent } from './ui/orders-header.component';
import { OrdersKpisComponent } from './ui/orders-kpis.component';
import { OrdersTableComponent } from './ui/orders-table.component';
import { OrdersToolbarComponent } from './ui/orders-toolbar.component';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-orders-page',
  imports: [OrdersHeaderComponent, OrdersKpisComponent, OrdersToolbarComponent, OrdersTableComponent, BatchLabelWidgetComponent, ErrorStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './orders.page.html',
})
export class OrdersPage {
  private readonly api = inject(AdminOrdersApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);

  // URL state (bound from the query string by the router)
  readonly q = input<string>();
  /** the router passes `undefined` when the query param is absent, so the default lives here */
  readonly statusParam = input<string | undefined>(undefined, { alias: 'status' });
  protected readonly status = computed(() => (this.statusParam() as OrderStatusFilter | undefined) ?? 'all');
  readonly page = input<string>();
  protected readonly pageNumber = computed(() => Math.max(1, Number(this.page()) || 1));
  protected readonly pageSize = PAGE_SIZE;
  protected readonly emptySet: ReadonlySet<string> = new Set();

  protected readonly summary = rxResource({ stream: () => this.api.summary() });
  protected readonly list = rxResource({
    params: () => ({ q: this.q(), status: this.status(), page: this.pageNumber(), pageSize: PAGE_SIZE }),
    stream: ({ params }) => this.api.list(params),
  });
  protected readonly labelOptions = rxResource({ stream: () => this.api.labelOptions() });

  protected readonly selected = signal<ReadonlySet<string>>(new Set());
  protected readonly queue = signal<LabelQueueItem[]>([]);
  protected readonly formatCode = signal('');
  protected readonly stationCode = signal('');
  protected readonly printing = signal(false);

  protected readonly exportHref = computed(() => this.api.exportLink({ q: this.q(), status: this.status() }));

  constructor() {
    // pick the first format/station once the options arrive
    effect(() => {
      const o = this.labelOptions.value();
      if (o && !this.formatCode()) {
        this.formatCode.set(o.formats[0]?.code ?? '');
        this.stationCode.set(o.stations[0]?.code ?? '');
      }
    });
    interval(30_000).pipe(takeUntilDestroyed()).subscribe(() => this.refresh());
  }

  protected refresh(): void {
    this.summary.reload();
    this.list.reload();
  }

  private go(params: Record<string, string | number | null>): void {
    void this.router.navigate([], { queryParams: params, queryParamsHandling: 'merge' });
  }
  protected search(q: string): void {
    this.selected.set(new Set());
    this.go({ q: q.trim() || null, page: null });
  }
  protected setStatus(s: OrderStatusFilter): void {
    this.selected.set(new Set());
    this.go({ status: s === 'all' ? null : s, page: null });
  }
  protected setPage(p: number): void {
    this.go({ page: p === 1 ? null : p });
  }

  protected toggle(id: string): void {
    const next = new Set(this.selected());
    if (!next.delete(id)) next.add(id);
    this.selected.set(next);
  }
  protected toggleAll(checked: boolean): void {
    this.selected.set(checked ? new Set((this.list.value()?.items ?? []).map((o) => o.id)) : new Set());
  }

  protected queueSelected(): void {
    [...this.selected()].forEach((id) => this.enqueue(this.api.queueItem(id)));
    this.selected.set(new Set());
  }
  private enqueue(source: ReturnType<AdminOrdersApi['queueItem']>): void {
    source.subscribe({
      next: (item) => this.queue.update((q) => (q.some((x) => x.orderId === item.orderId) ? q : [...q, item])),
      error: (e) => this.toast.error('Could not queue the order', errorMessage(e)),
    });
  }

  protected printBatch(): void {
    this.printing.set(true);
    this.api
      .printBatch({ orderIds: this.queue().map((q) => q.orderId), formatCode: this.formatCode(), stationCode: this.stationCode() })
      .subscribe({
        next: (res) => {
          this.printing.set(false);
          this.toast.success('Batch sent to the print station');
          if (res.downloadUrl) window.open(res.downloadUrl, '_blank', 'noopener');
          this.queue.set([]);
          this.refresh();
        },
        error: (e) => {
          this.printing.set(false);
          this.toast.error('Batch failed', errorMessage(e));
        },
      });
  }

  protected async rowAction(event: { order: OrderSummary; code: OrderRowAction }): Promise<void> {
    const { order, code } = event;
    const done = (msg: string) => ({ next: () => { this.toast.success(msg); this.refresh(); }, error: (e: unknown) => this.toast.error('Action failed', errorMessage(e)) });
    switch (code) {
      case 'generate_label':
        this.api.createLabel(order.id).subscribe({
          next: (item) => { this.queue.update((q) => [...q.filter((x) => x.orderId !== item.orderId), item]); this.refresh(); },
          error: (e) => this.toast.error('Could not create the label', errorMessage(e)),
        });
        break;
      case 'reprint_label':
        this.enqueue(this.api.queueItem(order.id));
        break;
      case 'print_invoice':
      case 'tax_invoice':
      case 'download_slip':
        window.open(this.api.invoiceLink(order.id), '_blank', 'noopener');
        break;
      case 'fraud_dossier':
        window.open(this.api.dossierLink(order.id), '_blank', 'noopener');
        break;
      case 'live_tracking':
        if (order.carrier.trackingUrl) window.open(order.carrier.trackingUrl, '_blank', 'noopener');
        else this.toast.info('No live tracking link yet', 'The carrier has not scanned this parcel.');
        break;
      case 'hold': {
        const reason = await this.dialogs.prompt({ title: `Hold order ${order.number}`, label: 'Reason', multiline: true, confirmLabel: 'Hold order' });
        if (reason !== null) this.api.hold(order.id, reason).subscribe(done('Order put on hold'));
        break;
      }
      case 'manual_override':
        if (await this.dialogs.confirm({ title: 'Override fraud hold?', message: `Order ${order.number} will be released for fulfilment.`, confirmLabel: 'Release order' }))
          this.api.release(order.id).subscribe(done('Order released'));
        break;
      case 'void_blacklist':
        if (await this.dialogs.confirm({ title: 'Void and blacklist?', message: `Order ${order.number} will be cancelled and the customer blocked.`, confirmLabel: 'Void & blacklist', danger: true }))
          this.api.voidAndBlacklist(order.id).subscribe(done('Order voided'));
        break;
    }
  }
}
