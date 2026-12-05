import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cart } from '@core/models';
import { StoreConfigService } from '@core/config/store-config.service';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { StarsComponent } from '@shared/ui';

@Component({
  selector: 'app-order-summary',
  imports: [MoneyPipe, StarsComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @let c = cart();
    <div class="lg:col-span-5 lg:sticky lg:top-28 flex flex-col gap-space-md self-start">
      <div class="bg-surface-container-lowest rounded-2xl shadow-md overflow-hidden">
        <div class="bg-primary text-on-primary px-space-md py-space-sm flex items-center justify-between">
          <h2 class="font-title-md text-title-md font-bold flex items-center gap-space-xs"><span class="material-symbols-outlined text-[22px]">receipt_long</span> Order Summary</h2>
          <span class="px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed font-label-code text-[11px] font-bold">{{ c.itemCount }} {{ c.itemCount === 1 ? 'Item' : 'Items' }}</span>
        </div>
        <div class="p-space-md flex flex-col gap-space-xs font-body-md text-on-surface">
          <div class="flex justify-between"><span>Bag Subtotal</span><span class="font-tabular-data">{{ c.subtotal | money }}</span></div>
          @if (c.coupon; as k) {
            <div class="flex justify-between text-secondary"><span>Promotional Coupon ({{ k.code }})</span><span class="font-tabular-data">-{{ k.discountAmount | money }}</span></div>
          }
          <div class="flex justify-between items-center text-secondary">
            <span>Shipping</span>
            <span class="font-tabular-data">
              @if (c.shippingListPrice > c.shippingTotal) { <span class="line-through text-outline mr-1">{{ c.shippingListPrice | money }}</span> }
              {{ c.shippingTotal | money }}
            </span>
          </div>
          <div class="flex justify-between"><span>{{ c.taxLabel }}</span><span class="font-tabular-data">{{ c.taxTotal | money }}</span></div>
          @if (c.storeCreditApplied > 0) {
            <div class="flex justify-between text-secondary"><span>Store credit</span><span class="font-tabular-data">-{{ c.storeCreditApplied | money }}</span></div>
          }
          <div class="pt-space-sm mt-space-xs border-t border-surface-container flex items-end justify-between">
            <div>
              <div class="font-title-md text-title-md font-bold text-primary">Total Amount</div>
              @if (c.savingsTotal > 0) { <div class="font-label-code text-label-code text-secondary">Includes {{ c.savingsTotal | money }} in Instant Savings</div> }
            </div>
            <div class="text-right">
              <div class="font-tabular-data text-display-lg font-bold text-primary leading-none">{{ c.total | money }}</div>
              <div class="font-label-code text-[10px] text-on-surface-variant">{{ c.currency }}</div>
            </div>
          </div>
          <button type="button" class="mt-space-sm w-full h-12 rounded-2xl bg-primary text-on-primary hover:bg-primary-container font-headline-md text-title-md font-bold flex items-center justify-center gap-space-xs disabled:opacity-50 transition-colors" [disabled]="disabled() || busy()" (click)="placeOrder.emit()">
            <span class="material-symbols-outlined text-[20px]">lock</span> {{ busy() ? 'Processing…' : 'Place Order — ' }}{{ busy() ? '' : (c.total | money) }}
          </button>
          @if (c.deliveryEstimate) {
            <div class="flex items-center justify-center gap-1 font-body-sm text-on-surface-variant"><span class="material-symbols-outlined text-[16px] text-secondary">bolt</span> Estimated Delivery: {{ c.deliveryEstimate }}</div>
          }
          @if (config.config()?.assurances?.length) {
            <div class="grid grid-cols-3 gap-space-xs mt-space-xs">
              @for (a of (config.config()?.assurances ?? []).slice(0, 3); track a.title) {
                <div class="rounded-2xl bg-surface-container-low p-space-xs text-center"><span class="material-symbols-outlined text-[20px] text-primary">{{ a.icon }}</span><div class="font-label-code text-[10px] text-on-surface font-semibold leading-tight">{{ a.title }}</div></div>
              }
            </div>
          }
          @if (c.review; as r) {
            <div class="mt-space-xs p-space-sm rounded-2xl bg-surface-container-low flex items-start gap-space-sm">
              <span class="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-label-code text-[11px] font-semibold shrink-0">{{ r.initials }}</span>
              <div><div class="flex items-center gap-1 text-secondary"><app-stars [value]="r.rating" [size]="14" /> <span class="font-label-code text-[11px] text-on-surface-variant">{{ r.label }}</span></div><div class="font-body-sm italic text-on-surface-variant">“{{ r.quote }}”</div></div>
            </div>
          }
        </div>
      </div>
      <a routerLink="/orders/track" class="bg-surface-container-lowest p-space-sm px-space-md rounded-2xl shadow-sm flex items-center justify-between font-body-sm text-on-surface-variant hover:bg-surface-container-low"><span class="flex items-center gap-space-xs"><span class="material-symbols-outlined text-[18px]">support_agent</span> Need checkout assistance?</span><span class="text-secondary font-semibold flex items-center">Track an order <span class="material-symbols-outlined text-[16px]">chevron_right</span></span></a>
    </div>
  `,
})
export class OrderSummaryComponent {
  readonly cart = input.required<Cart>();
  readonly disabled = input(false);
  readonly busy = input(false);
  readonly placeOrder = output<void>();
  protected readonly config = inject(StoreConfigService);
}
