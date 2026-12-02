import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, signal, viewChild } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { AdminInventoryApi } from '@core/api/admin/admin-inventory.api';
import { errorMessage } from '@core/http/api.interceptors';
import { InventoryItem, InventoryRowAction, InventoryStatusFilter } from '@core/models';
import { DialogService } from '@shared/services/dialog.service';
import { ToastService } from '@shared/services/toast.service';
import { ErrorStateComponent } from '@shared/ui';
import { DockManifestsCardComponent } from './ui/dock-manifests-card.component';
import { HubNetworkCardComponent } from './ui/hub-network-card.component';
import { InventoryBulkBarComponent } from './ui/inventory-bulk-bar.component';
import { InventoryFiltersComponent } from './ui/inventory-filters.component';
import { InventoryHeaderComponent } from './ui/inventory-header.component';
import { InventoryKpisComponent } from './ui/inventory-kpis.component';
import { InventoryTableComponent } from './ui/inventory-table.component';

@Component({
  selector: 'app-inventory-page',
  imports: [
    InventoryHeaderComponent,
    InventoryKpisComponent,
    InventoryFiltersComponent,
    InventoryBulkBarComponent,
    InventoryTableComponent,
    HubNetworkCardComponent,
    DockManifestsCardComponent,
    ErrorStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './inventory.page.html',
})
export class InventoryPage {
  private readonly api = inject(AdminInventoryApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);
  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('csv');

  // URL state
  readonly q = input<string>();
  readonly hubId = input<string>();
  readonly classId = input<string>();
  readonly statusParam = input<string | undefined>(undefined, { alias: 'status' });
  protected readonly status = computed(() => (this.statusParam() as InventoryStatusFilter | undefined) ?? 'all');
  readonly page = input<string>();
  readonly size = input<string>();
  protected readonly pageNumber = computed(() => Math.max(1, Number(this.page()) || 1));
  protected readonly pageSize = computed(() => Number(this.size()) || 10);

  protected readonly summary = rxResource({ stream: () => this.api.summary() });
  protected readonly hubs = rxResource({ stream: () => this.api.hubs() });
  protected readonly inbound = rxResource({ stream: () => this.api.inbound() });
  protected readonly list = rxResource({
    params: () => ({ q: this.q(), hubId: this.hubId(), classId: this.classId(), status: this.status(), page: this.pageNumber(), pageSize: this.pageSize() }),
    stream: ({ params }) => this.api.items(params),
  });

  protected readonly selected = signal<ReadonlySet<string>>(new Set());
  protected readonly exportHref = computed(() =>
    this.api.exportLink({ q: this.q(), hubId: this.hubId(), classId: this.classId(), status: this.status() }),
  );

  protected reload(): void {
    [this.summary, this.hubs, this.inbound, this.list].forEach((r) => r.reload());
  }

  // ---- URL state helpers ----
  private go(params: Record<string, string | number | null>): void {
    this.selected.set(new Set());
    void this.router.navigate([], { queryParams: params, queryParamsHandling: 'merge' });
  }
  protected search(q: string): void { this.go({ q: q.trim() || null, page: null }); }
  protected setHub(id: string): void { this.go({ hubId: id || null, page: null }); }
  protected setClass(id: string): void { this.go({ classId: id || null, page: null }); }
  protected setStatus(s: InventoryStatusFilter): void { this.go({ status: s === 'all' ? null : s, page: null }); }
  protected setPage(p: number): void { this.go({ page: p === 1 ? null : p }); }
  protected setPageSize(n: number): void { this.go({ size: n === 10 ? null : n, page: null }); }

  // ---- selection ----
  protected toggle(id: string): void {
    const next = new Set(this.selected());
    if (!next.delete(id)) next.add(id);
    this.selected.set(next);
  }
  protected toggleAll(checked: boolean): void {
    this.selected.set(checked ? new Set((this.list.value()?.items ?? []).map((i) => i.id)) : new Set());
  }

  // ---- actions ----
  private fail = (title: string) => (e: unknown) => this.toast.error(title, errorMessage(e));

  protected openCsvPicker(): void {
    this.fileInput()?.nativeElement.click();
  }
  protected importCsv(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.api.importCsv(file).subscribe({
      next: (r) => { this.toast.success('Import finished', `${r.imported} rows imported`); this.reload(); },
      error: this.fail('Import failed'),
    });
    input.value = '';
  }

  protected async purchaseOrder(itemIds = [...this.selected()], expedite = false): Promise<void> {
    if (!itemIds.length) return void this.toast.info('Select at least one SKU first');
    const v = await this.dialogs.form({
      title: 'New purchase order',
      message: `${itemIds.length} SKU${itemIds.length === 1 ? '' : 's'} will be included.`,
      fields: [
        { key: 'quantity', label: 'Quantity per SKU', type: 'number', value: 100, min: 1, required: true },
        { key: 'expedite', label: 'Expedite shipping', type: 'checkbox', value: expedite },
      ],
      confirmLabel: 'Create PO',
    });
    if (!v) return;
    this.api.createPurchaseOrder({ itemIds, quantity: v['quantity'] as number, expedite: v['expedite'] as boolean }).subscribe({
      next: (po) => { this.toast.success('Purchase order created', po.reference); this.reload(); },
      error: this.fail('Could not create the purchase order'),
    });
  }

  protected async transfer(): Promise<void> {
    const itemIds = [...this.selected()];
    if (!itemIds.length) return void this.toast.info('Select at least one SKU first');
    const hubs = (this.list.value()?.hubs ?? []).map((h) => ({ value: h.id, label: h.name }));
    const v = await this.dialogs.form({
      title: 'Inter-hub transfer',
      fields: [
        { key: 'fromHubId', label: 'From hub', type: 'select', options: hubs },
        { key: 'toHubId', label: 'To hub', type: 'select', options: hubs, value: hubs[1]?.value },
        { key: 'quantity', label: 'Units per SKU', type: 'number', value: 10, min: 1, required: true },
      ],
      confirmLabel: 'Start transfer',
    });
    if (!v) return;
    if (v['fromHubId'] === v['toHubId']) return void this.toast.error('Pick two different hubs');
    this.api.transfer({ itemIds, fromHubId: v['fromHubId'] as string, toHubId: v['toHubId'] as string, quantity: v['quantity'] as number }).subscribe({
      next: () => { this.toast.success('Transfer scheduled'); this.reload(); },
      error: this.fail('Transfer failed'),
    });
  }

  protected async adjustSafety(): Promise<void> {
    const itemIds = [...this.selected()];
    const v = await this.dialogs.form({
      title: 'Adjust safety threshold',
      fields: [{ key: 'safetyMin', label: 'New safety minimum (units)', type: 'number', value: 50, min: 0, required: true }],
      confirmLabel: 'Apply',
    });
    if (!v) return;
    this.api.setSafetyMin(itemIds, v['safetyMin'] as number).subscribe({
      next: () => { this.toast.success('Safety threshold updated'); this.reload(); },
      error: this.fail('Update failed'),
    });
  }

  protected async rowAction(e: { item: InventoryItem; code: InventoryRowAction }): Promise<void> {
    const { item, code } = e;
    switch (code) {
      case 'adjust': {
        const hubs = item.allocations.map((a) => ({ value: a.hubId, label: `${a.hubName} (${a.units} units)` }));
        const v = await this.dialogs.form({
          title: `Adjust ${item.sku}`,
          fields: [
            { key: 'hubId', label: 'Hub', type: 'select', options: hubs },
            { key: 'newQuantity', label: 'Counted quantity', type: 'number', min: 0, required: true },
            { key: 'reason', label: 'Reason', type: 'text', required: true, placeholder: 'Cycle count, damage, found stock…' },
          ],
          confirmLabel: 'Save count',
        });
        if (!v) return;
        this.api.adjust(item.id, { hubId: v['hubId'] as string, newQuantity: v['newQuantity'] as number, reason: v['reason'] as string }).subscribe({
          next: () => { this.toast.success('Stock count updated'); this.reload(); },
          error: this.fail('Adjustment failed'),
        });
        return;
      }
      case 'history':
        this.api.movements(item.id).subscribe({
          next: (rows) =>
            void this.dialogs.info({
              title: `Movement history — ${item.sku}`,
              rows: rows.map((m) => ({
                primary: `${m.hubName} · ${m.reason}`,
                secondary: `${new Date(m.occurredAt).toLocaleString()} · ${m.actor}`,
                trailing: `${m.delta > 0 ? '+' : ''}${m.delta}`,
              })),
            }),
          error: this.fail('Could not load the history'),
        });
        return;
      case 'track_manifest':
        document.querySelector('app-dock-manifests-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      default:
        return this.purchaseOrder([item.id], code !== 'reorder');
    }
  }
}
