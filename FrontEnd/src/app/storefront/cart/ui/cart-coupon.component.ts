import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Cart } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';

@Component({
  selector: 'app-cart-coupon',
  imports: [MoneyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <div class="bg-surface-container-lowest p-space-md rounded-3xl shadow-sm flex flex-col gap-space-sm">
      <div class="flex flex-wrap items-center justify-between gap-space-xs">
        <h3 class="font-title-md text-title-md text-primary flex items-center gap-space-xs"><span class="material-symbols-outlined text-secondary text-[22px]">sell</span> Have a promotional or hardware voucher?</h3>
        @if (cart().coupon; as c) {
          <span class="font-label-code text-label-code text-secondary font-semibold">{{ c.code }} applied (-{{ c.discountAmount | money }})</span>
        }
      </div>
      <form class="flex gap-space-xs" (submit)="$event.preventDefault(); apply.emit(code.value.trim()); code.value = ''">
        <input #code type="text" class="flex-1 min-w-0 h-10 px-space-sm rounded-xl bg-surface-container-low font-tabular-data uppercase tracking-wide focus:outline-none focus:ring-1 focus:ring-primary" placeholder="Coupon code" [value]="cart().coupon?.code ?? ''" />
        <button type="submit" class="h-10 px-space-md rounded-xl bg-primary text-on-primary font-body-md font-medium hover:bg-primary-container">Apply</button>
        @if (cart().coupon) {
          <button type="button" class="h-10 px-space-sm rounded-xl bg-surface-container-low text-on-surface-variant hover:text-error" (click)="remove.emit()" aria-label="Remove coupon"><span class="material-symbols-outlined text-[20px]">close</span></button>
        }
      </form>
      @if (cart().coupon; as c) {
        <div class="flex items-center gap-1 font-body-sm text-secondary"><span class="material-symbols-outlined text-[16px]">check_circle</span> {{ c.description }}</div>
      }
    </div>
  `,
})
export class CartCouponComponent {
  readonly cart = input.required<Cart>();
  readonly apply = output<string>();
  readonly remove = output<void>();
}
