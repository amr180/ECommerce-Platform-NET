import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { AccountApi } from '@core/api/store/account.api';
import { errorMessage } from '@core/http/api.interceptors';
import { AccountOrder } from '@core/models';
import { ImgFallbackDirective } from '@shared/directives/img-fallback.directive';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { DialogService } from '@shared/services/dialog.service';
import { ToastService } from '@shared/services/toast.service';
import { EmptyStateComponent, ErrorStateComponent, PaginatorComponent, SkeletonComponent } from '@shared/ui';

@Component({
  selector: 'app-orders-tab',
  imports: [RouterLink, ImgFallbackDirective, MoneyPipe, EmptyStateComponent, ErrorStateComponent, PaginatorComponent, SkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-space-md">
      <div class="flex flex-col sm:flex-row gap-space-xs">
        <div class="relative flex-1">
          <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">search</span>
          <input #box type="text" class="w-full h-10 pl-10 pr-space-sm rounded-lg bg-surface-container-lowest shadow-sm focus:outline-none focus:ring-1 focus:ring-primary" placeholder="Search by order number or product…" [value]="q() ?? ''" (keydown.enter)="go({ q: box.value || null, page: null })" />
        </div>
        <select class="h-10 px-space-sm rounded-lg bg-surface-container-lowest shadow-sm" (change)="go({ period: $any($event.target).value || null, page: null })">
          <option value="">All time</option>
          @for (p of orders.value()?.periods ?? []; track p.code) { <option [value]="p.code" [selected]="p.code === period()">{{ p.label }}</option> }
        </select>
        <select class="h-10 px-space-sm rounded-lg bg-surface-container-lowest shadow-sm" (change)="go({ status: $any($event.target).value || null, page: null })">
          <option value="">All statuses</option>
          @for (s of orders.value()?.statuses ?? []; track s.code) { <option [value]="s.code" [selected]="s.code === status()">{{ s.label }}</option> }
        </select>
      </div>

      @if (orders.error(); as err) {
        <app-error-state [error]="err" (retry)="orders.reload()" />
      } @else if (orders.value(); as page) {
        @for (o of page.items; track o.id) {
          <article class="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
            <header class="px-space-md py-space-sm bg-surface-container-low flex flex-wrap items-center justify-between gap-space-xs">
              <div class="flex items-center gap-space-md flex-wrap">
                <div><div class="font-label-code text-[11px] text-on-surface-variant uppercase">Order</div><div class="font-tabular-data font-bold text-primary">#{{ o.number }}</div></div>
                <div><div class="font-label-code text-[11px] text-on-surface-variant uppercase">Placed</div><div class="font-body-md text-on-surface">{{ o.placedAtLabel }}</div></div>
                <div><div class="font-label-code text-[11px] text-on-surface-variant uppercase">Total</div><div class="font-tabular-data font-bold text-primary">{{ o.total | money }}</div></div>
              </div>
              <span class="px-2 py-0.5 rounded-full font-label-code text-[11px] font-bold" [class]="o.statusTone === 'active' ? 'bg-secondary-container text-on-secondary-container' : o.statusTone === 'done' ? 'bg-surface-container-high text-on-surface' : 'bg-tertiary-fixed text-on-tertiary-fixed-variant'">{{ o.statusLabel }}</span>
            </header>
            @if (o.shipment; as s) {
              <div class="px-space-md py-space-sm bg-secondary-container/20 flex flex-wrap items-center justify-between gap-space-xs">
                <div class="font-body-sm text-on-surface"><strong>{{ s.carrierLabel }}</strong> • {{ s.etaLabel }} • <span class="font-tabular-data">{{ s.trackingNumber }}</span></div>
                <a [routerLink]="['/orders', o.number, 'tracking']" class="h-8 px-space-sm rounded-lg bg-primary text-on-primary font-body-sm font-medium flex items-center gap-1 hover:bg-primary-container"><span class="material-symbols-outlined text-[16px]">location_searching</span> Track</a>
              </div>
            }
            <div class="divide-y divide-surface-container">
              @for (i of o.items; track i.slug + i.name) {
                <div class="p-space-md flex items-center gap-space-sm">
                  <div class="w-16 h-16 rounded-lg bg-surface-container-low overflow-hidden shrink-0"><img [appImg]="i.imageUrl" [alt]="i.name" class="w-full h-full object-cover" /></div>
                  <div class="flex-1 min-w-0">
                    <div class="font-label-code text-[11px] text-secondary uppercase font-bold">{{ i.category }}</div>
                    <a [routerLink]="['/products', i.slug]" class="font-title-md text-body-md font-bold text-primary hover:underline">{{ i.name }}</a>
                    @if (i.options) { <div class="font-body-sm text-on-surface-variant">{{ i.options }}</div> }
                    <div class="font-label-code text-[11px] text-outline">Qty {{ i.quantity }}{{ i.serialNumber ? ' • S/N ' + i.serialNumber : '' }}{{ i.warrantyLabel ? ' • ' + i.warrantyLabel : '' }}</div>
                  </div>
                  <span class="font-tabular-data font-bold text-primary">{{ i.lineTotal | money }}</span>
                </div>
              }
            </div>
            <footer class="px-space-md py-space-sm bg-surface-container-low/50 flex flex-wrap items-center justify-between gap-space-xs">
              <span class="font-body-sm text-on-surface-variant">{{ o.footerNote }}</span>
              <div class="flex flex-wrap gap-space-xs">
                @if (o.can.buyAgain) { <button type="button" class="act" (click)="buyAgain(o)">Buy again</button> }
                @if (o.can.review) { <a [routerLink]="['/products', o.items[0].slug]" fragment="reviews" class="act">Write review</a> }
                @if (o.can.return) { <button type="button" class="act" (click)="startReturn(o)">Start return</button> }
                @if (o.can.warrantyClaim) { <button type="button" class="act" (click)="warrantyClaim(o)">Warranty claim</button> }
                @if (o.can.modify) { <button type="button" class="act" (click)="cancel(o)">Cancel order</button> }
                @if (o.can.support) { <button type="button" class="act" (click)="support(o)">Get support</button> }
                @if (o.invoiceUrl) { <a [href]="o.invoiceUrl" class="act">Invoice</a> }
              </div>
            </footer>
          </article>
        } @empty {
          <app-empty-state icon="receipt_long" title="No orders found" hint="Orders you place will show up here." />
        }
        @if (page.total > page.pageSize) {
          <div class="flex justify-center"><app-paginator [page]="page.page" [pageSize]="page.pageSize" [total]="page.total" (pageChange)="go({ page: $event === 1 ? null : $event })" /></div>
        }
      } @else {
        <app-skeleton height="14rem" /><app-skeleton height="14rem" />
      }
    </div>
  `,
  styles: `
    .act {
      @apply h-8 px-space-sm rounded-lg bg-surface-container-lowest text-on-surface font-body-sm font-medium hover:bg-surface-container flex items-center shadow-sm;
    }
  `,
})
export class OrdersTabComponent {
  private readonly api = inject(AccountApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);

  readonly q = input<string>();
  readonly period = input<string>();
  readonly status = input<string>();
  readonly page = input<string>();

  protected readonly orders = rxResource({
    params: () => ({ q: this.q(), period: this.period(), status: this.status(), page: Number(this.page()) || 1, pageSize: 5 }),
    stream: ({ params }) => this.api.orders(params),
  });
  protected readonly empty = computed(() => (this.orders.value()?.items.length ?? 0) === 0);

  protected go(params: Record<string, string | number | null>): void {
    void this.router.navigate([], { queryParams: params, queryParamsHandling: 'merge' });
  }

  private act(source: ReturnType<AccountApi['buyAgain']>, ok: string, after?: () => void): void {
    source.subscribe({ next: () => { this.toast.success(ok); after?.(); }, error: (e) => this.toast.error('Request failed', errorMessage(e)) });
  }
  protected buyAgain(o: AccountOrder): void {
    this.act(this.api.buyAgain(o.number), 'Items added to your bag', () => void this.router.navigateByUrl('/cart'));
  }
  protected async startReturn(o: AccountOrder): Promise<void> {
    const r = await this.dialogs.prompt({ title: `Return for #${o.number}`, label: 'Reason', multiline: true, confirmLabel: 'Start return' });
    if (r) this.act(this.api.startReturn(o.number, r), 'Return started — check your email for the label', () => this.orders.reload());
  }
  protected async warrantyClaim(o: AccountOrder): Promise<void> {
    const d = await this.dialogs.prompt({ title: `Warranty claim for #${o.number}`, label: 'Describe the problem', multiline: true, confirmLabel: 'Submit claim' });
    if (d) this.act(this.api.warrantyClaim(o.number, d), 'Claim submitted');
  }
  protected async cancel(o: AccountOrder): Promise<void> {
    if (await this.dialogs.confirm({ title: `Cancel order #${o.number}?`, message: 'This cannot be undone.', confirmLabel: 'Cancel order', danger: true })) this.act(this.api.cancelOrder(o.number), 'Order cancelled', () => this.orders.reload());
  }
  protected async support(o: AccountOrder): Promise<void> {
    const m = await this.dialogs.prompt({ title: `Support for #${o.number}`, label: 'How can we help?', multiline: true, confirmLabel: 'Send' });
    if (m) this.act(this.api.contactSupport(o.number, m), 'Support request sent');
  }
}
