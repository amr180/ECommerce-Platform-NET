import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Cart, PaymentMethodCode } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';

const FIELD = 'h-10 w-full px-space-sm rounded-2xl bg-surface-container-low text-on-surface focus:outline-none focus:ring-1 focus:ring-primary';
const META: Record<PaymentMethodCode, { label: string; icon: string }> = {
  card: { label: 'Card', icon: 'credit_card' },
  apple_pay: { label: 'Apple Pay', icon: 'phone_iphone' },
  paypal: { label: 'PayPal', icon: 'account_balance_wallet' },
  klarna: { label: 'Klarna', icon: 'payments' },
};

@Component({
  selector: 'app-payment-section',
  imports: [ReactiveFormsModule, MoneyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <div class="bg-surface-container-lowest p-space-md rounded-2xl shadow-sm flex flex-col gap-space-md">
      <div class="flex flex-wrap items-center justify-between gap-space-xs">
        <h2 class="font-title-md text-title-md font-bold text-primary flex items-center gap-space-xs"><span class="material-symbols-outlined text-[22px]">credit_card</span> Payment Method</h2>
        <span class="flex items-center gap-1 font-label-code text-label-code text-secondary"><span class="material-symbols-outlined text-[16px]">verified_user</span> PCI-DSS Level 1 Compliant</span>
      </div>

      <div class="grid grid-flow-col auto-cols-fr gap-1 p-1 rounded-2xl bg-surface-container-low overflow-x-auto" role="tablist">
        @for (m of methods(); track m.code) {
          <button type="button" role="tab" class="h-9 px-space-sm rounded-2xl font-body-md flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors" [class]="m.code === method() ? 'bg-primary text-on-primary' : 'text-on-surface hover:bg-surface-container'" (click)="methodChange.emit(m.code)">
            <span class="material-symbols-outlined text-[18px]">{{ m.icon }}</span> {{ m.label }}
          </button>
        }
      </div>

      @switch (method()) {
        @case ('card') {
          <form [formGroup]="form()" class="grid grid-cols-1 sm:grid-cols-3 gap-space-sm">
            @if (cart().savedCards.length) {
              <label class="sm:col-span-3 flex flex-col gap-1 font-label-code text-label-code text-on-surface-variant">
                Saved card
                <select class="${FIELD}" (change)="savedCard.emit($any($event.target).value)">
                  <option value="">Use a new card</option>
                  @for (c of cart().savedCards; track c.id) { <option [value]="c.id">{{ c.brand }} •••• {{ c.last4 }} ({{ c.expiry }})</option> }
                </select>
              </label>
            }
            <label class="sm:col-span-3 flex flex-col gap-1 font-label-code text-label-code text-on-surface-variant">Card Number<input formControlName="number" inputmode="numeric" autocomplete="cc-number" placeholder="•••• •••• •••• ••••" class="${FIELD} font-tabular-data" /></label>
            <label class="sm:col-span-3 flex flex-col gap-1 font-label-code text-label-code text-on-surface-variant">Cardholder Name<input formControlName="holder" autocomplete="cc-name" class="${FIELD} uppercase" /></label>
            <label class="sm:col-span-2 flex flex-col gap-1 font-label-code text-label-code text-on-surface-variant">Expiration (MM/YY)<input formControlName="expiry" autocomplete="cc-exp" placeholder="MM/YY" class="${FIELD} font-tabular-data" /></label>
            <label class="flex flex-col gap-1 font-label-code text-label-code text-on-surface-variant">CVC<input formControlName="cvc" inputmode="numeric" autocomplete="cc-csc" placeholder="•••" maxlength="4" class="${FIELD} font-tabular-data" /></label>
            <label class="sm:col-span-3 flex items-center gap-space-xs font-body-sm text-on-surface"><input type="checkbox" formControlName="save" class="rounded accent-primary" /> Save this payment card securely for future 1-click checkout</label>
          </form>
        }
        @case ('apple_pay') {
          <div class="p-space-md rounded-2xl bg-surface-container-low flex items-start gap-space-sm">
            <span class="material-symbols-outlined text-[28px] text-primary">phone_iphone</span>
            <div><div class="font-title-md text-body-md font-bold text-primary">Fast Apple Pay Checkout</div><div class="font-body-sm text-on-surface-variant">Authorize instantly with Touch ID or Face ID using your default Wallet card.</div></div>
          </div>
        }
        @case ('paypal') {
          <div class="p-space-md rounded-2xl bg-surface-container-low flex items-start gap-space-sm">
            <span class="material-symbols-outlined text-[28px] text-primary">account_balance_wallet</span>
            <div><div class="font-title-md text-body-md font-bold text-primary">Connect PayPal Account</div><div class="font-body-sm text-on-surface-variant">You will be securely redirected to PayPal to authorize the payment of {{ cart().total | money }}.</div></div>
          </div>
        }
        @case ('klarna') {
          <div class="p-space-md rounded-2xl bg-surface-container-low flex flex-col gap-space-sm">
            @if (cart().installments; as i) {
              <div class="flex items-center justify-between"><span class="font-title-md text-body-md font-bold text-primary">Pay in {{ i.count }} interest-free installments</span><span class="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-code text-[10px] font-bold">{{ i.apr }}</span></div>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-space-xs">
                @for (s of i.schedule; track s.label) {
                  <div class="rounded-xl bg-surface-container-lowest p-space-sm text-center"><div class="font-label-code text-[10px] text-on-surface-variant uppercase">{{ s.label }}</div><div class="font-tabular-data font-bold text-primary">{{ s.amount | money }}</div></div>
                }
              </div>
            } @else {
              <div class="font-body-sm text-on-surface-variant">Installments are not available for this order.</div>
            }
          </div>
        }
      }
    </div>
  `,
})
export class PaymentSectionComponent {
  readonly cart = input.required<Cart>();
  readonly method = input.required<PaymentMethodCode>();
  readonly form = input.required<FormGroup>();
  readonly methodChange = output<PaymentMethodCode>();
  readonly savedCard = output<string>();
  protected readonly methods = computed(() => this.cart().availablePaymentMethods.map((code) => ({ code, ...META[code] })));
}
