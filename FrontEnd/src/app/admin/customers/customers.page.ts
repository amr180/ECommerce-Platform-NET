import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { AdminCustomersApi } from '@core/api/admin/admin-customers.api';
import { errorMessage } from '@core/http/api.interceptors';
import { CrmCustomer, CustomerSegmentCode } from '@core/models';
import { DialogService } from '@shared/services/dialog.service';
import { ToastService } from '@shared/services/toast.service';
import { ErrorStateComponent } from '@shared/ui';
import { CustomerSpotlightComponent } from './ui/customer-spotlight.component';
import { CustomersHeaderComponent } from './ui/customers-header.component';
import { CustomersKpisComponent } from './ui/customers-kpis.component';
import { CustomersListComponent } from './ui/customers-list.component';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-customers-page',
  imports: [CustomersHeaderComponent, CustomersKpisComponent, CustomersListComponent, CustomerSpotlightComponent, ErrorStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './customers.page.html',
})
export class CustomersPage {
  private readonly api = inject(AdminCustomersApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);

  readonly q = input<string>();
  readonly segmentParam = input<string | undefined>(undefined, { alias: 'segment' });
  readonly sortParam = input<string | undefined>(undefined, { alias: 'sort' });
  protected readonly segment = computed(() => (this.segmentParam() as CustomerSegmentCode | undefined) ?? 'all');
  protected readonly sort = computed(() => this.sortParam() ?? 'gmv_desc');
  readonly page = input<string>();
  protected readonly pageNumber = computed(() => Math.max(1, Number(this.page()) || 1));
  protected readonly pageSize = PAGE_SIZE;
  protected readonly emptySet: ReadonlySet<string> = new Set();

  protected readonly summary = rxResource({ stream: () => this.api.summary() });
  protected readonly list = rxResource({
    params: () => ({ q: this.q(), segment: this.segment(), sort: this.sort() as never, page: this.pageNumber(), pageSize: PAGE_SIZE }),
    stream: ({ params }) => this.api.list(params),
  });

  /** id of the customer shown in the 360° panel (defaults to the first row of the current view) */
  private readonly pickedId = signal<string | null>(null);
  protected readonly spotlightId = computed(() => this.pickedId() ?? this.list.value()?.items[0]?.id ?? null);
  protected readonly profile = rxResource({
    params: () => this.spotlightId() ?? undefined,
    stream: ({ params }) => this.api.profile(params),
  });

  protected readonly selected = signal<ReadonlySet<string>>(new Set());
  protected readonly exportHref = computed(() => this.api.exportLink({ q: this.q(), segment: this.segment(), sort: this.sort() as never }));

  constructor() {
    // changing the view resets the picked customer
    effect(() => {
      this.q(); this.segment(); this.sort(); this.page();
      this.pickedId.set(null);
      this.selected.set(new Set());
    });
  }

  private go(params: Record<string, string | number | null>): void {
    void this.router.navigate([], { queryParams: params, queryParamsHandling: 'merge' });
  }
  protected search(q: string): void { this.go({ q: q.trim() || null, page: null }); }
  protected setSegment(s: CustomerSegmentCode): void { this.go({ segment: s === 'all' ? null : s, page: null }); }
  protected setSort(s: string): void { this.go({ sort: s === 'gmv_desc' ? null : s, page: null }); }
  protected setPage(p: number): void { this.go({ page: p === 1 ? null : p }); }

  protected toggle(id: string): void {
    const next = new Set(this.selected());
    if (!next.delete(id)) next.add(id);
    this.selected.set(next);
  }
  protected toggleAll(checked: boolean): void {
    this.selected.set(checked ? new Set((this.list.value()?.items ?? []).map((c) => c.id)) : new Set());
  }
  protected pick(id: string): void {
    this.pickedId.set(id);
  }

  protected reload(): void {
    this.summary.reload();
    this.list.reload();
    this.profile.reload();
  }

  protected async create(): Promise<void> {
    const v = await this.dialogs.form({
      title: 'Create customer',
      fields: [
        { key: 'name', label: 'Full name', required: true },
        { key: 'email', label: 'Email', type: 'email', required: true },
      ],
      confirmLabel: 'Create',
    });
    if (!v) return;
    this.api.create({ name: v['name'] as string, email: v['email'] as string }).subscribe({
      next: (c) => { this.toast.success('Customer created', c.name); this.reload(); this.pick(c.id); },
      error: (e) => this.toast.error('Could not create the customer', errorMessage(e)),
    });
  }

  protected async credit(target?: Pick<CrmCustomer, 'id' | 'name'>): Promise<void> {
    const id = target?.id ?? this.spotlightId();
    if (!id) return;
    const name = target?.name ?? this.profile.value()?.name ?? 'customer';
    const v = await this.dialogs.form({
      title: `Issue store credit to ${name}`,
      fields: [
        { key: 'amount', label: 'Amount', type: 'number', min: 1, required: true },
        { key: 'reason', label: 'Reason', type: 'text' },
      ],
      confirmLabel: 'Issue credit',
    });
    if (!v) return;
    this.api.issueCredit(id, { amount: v['amount'] as number, reason: v['reason'] as string }).subscribe({
      next: () => this.toast.success('Store credit issued'),
      error: (e) => this.toast.error('Could not issue the credit', errorMessage(e)),
    });
  }

  protected async email(target?: Pick<CrmCustomer, 'id' | 'name'>): Promise<void> {
    const id = target?.id ?? this.spotlightId();
    if (!id) return;
    const v = await this.dialogs.form({
      title: `Email ${target?.name ?? this.profile.value()?.name ?? 'customer'}`,
      fields: [
        { key: 'subject', label: 'Subject', required: true },
        { key: 'body', label: 'Message', type: 'textarea', required: true },
      ],
      confirmLabel: 'Send',
    });
    if (!v) return;
    this.api.sendEmail(id, { subject: v['subject'] as string, body: v['body'] as string }).subscribe({
      next: () => this.toast.success('Email sent'),
      error: (e) => this.toast.error('Email failed', errorMessage(e)),
    });
  }

  protected async upgrade(): Promise<void> {
    const id = this.spotlightId();
    if (!id) return;
    if (!(await this.dialogs.confirm({ title: 'Upgrade loyalty tier?', message: 'The customer moves to the next tier immediately.', confirmLabel: 'Upgrade' }))) return;
    this.api.upgradeTier(id).subscribe({
      next: () => { this.toast.success('Tier upgraded'); this.reload(); },
      error: (e) => this.toast.error('Upgrade failed', errorMessage(e)),
    });
  }
}
