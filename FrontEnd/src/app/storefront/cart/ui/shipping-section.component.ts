import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Cart } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';

const FIELD = 'h-10 w-full px-space-sm rounded-xl bg-surface-container-low text-on-surface focus:outline-none focus:ring-1 focus:ring-primary';

@Component({
  selector: 'app-shipping-section',
  imports: [ReactiveFormsModule, MoneyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <div class="bg-surface-container-lowest p-space-md rounded-3xl shadow-sm flex flex-col gap-space-md">
      <div class="flex flex-wrap items-center justify-between gap-space-xs">
        <h2 class="font-title-md text-title-md font-bold text-primary flex items-center gap-space-xs"><span class="material-symbols-outlined text-[22px]">local_shipping</span> Shipping Address</h2>
        @if (cart().savedAddresses.length) {
          <label class="flex items-center gap-space-xs font-body-sm text-on-surface-variant">
            Saved addresses:
            <select class="h-8 px-space-xs rounded-xl bg-surface-container-low text-on-surface" (change)="pickSaved.emit($any($event.target).value)">
              <option value="">Choose…</option>
              @for (a of cart().savedAddresses; track a.id) {
                <option [value]="a.id">{{ a.label ?? a.line1 }}</option>
              }
            </select>
          </label>
        }
      </div>

      <form [formGroup]="form()" class="grid grid-cols-1 sm:grid-cols-2 gap-space-sm" (focusout)="blur.emit()">
        <label class="flex flex-col gap-1 font-label-code text-label-code text-on-surface-variant">First Name<input formControlName="firstName" autocomplete="given-name" class="${FIELD}" /></label>
        <label class="flex flex-col gap-1 font-label-code text-label-code text-on-surface-variant">Last Name<input formControlName="lastName" autocomplete="family-name" class="${FIELD}" /></label>
        <label class="sm:col-span-2 flex flex-col gap-1 font-label-code text-label-code text-on-surface-variant">Street Address<input formControlName="line1" autocomplete="address-line1" class="${FIELD}" /></label>
        <div class="sm:col-span-2 grid grid-cols-2 sm:grid-cols-5 gap-space-sm">
          <label class="col-span-2 sm:col-span-3 flex flex-col gap-1 font-label-code text-label-code text-on-surface-variant">City<input formControlName="city" autocomplete="address-level2" class="${FIELD}" /></label>
          <label class="flex flex-col gap-1 font-label-code text-label-code text-on-surface-variant">State<input formControlName="state" autocomplete="address-level1" class="${FIELD}" /></label>
          <label class="flex flex-col gap-1 font-label-code text-label-code text-on-surface-variant">ZIP Code<input formControlName="postalCode" autocomplete="postal-code" class="${FIELD}" /></label>
        </div>
      </form>

      <div class="flex flex-col gap-space-xs">
        <span class="font-body-sm text-body-sm text-on-surface-variant">Select Fulfillment Tier:</span>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-space-sm" role="radiogroup">
          @for (m of cart().shippingMethods; track m.code) {
            <label class="p-space-sm rounded-2xl cursor-pointer flex flex-col gap-1 transition-colors" [class]="m.code === cart().selectedShippingMethod ? 'bg-primary-fixed ring-2 ring-primary' : 'bg-surface-container-low hover:bg-surface-container'">
              <div class="flex items-center justify-between gap-space-xs">
                <span class="flex items-center gap-space-xs font-title-md text-body-md font-bold text-primary">
                  <input type="radio" name="shipping" class="accent-primary" [checked]="m.code === cart().selectedShippingMethod" (change)="selectMethod.emit(m.code)" /> {{ m.name }}
                  @if (m.icon) { <span class="material-symbols-outlined text-[16px] text-secondary">{{ m.icon }}</span> }
                </span>
                <span class="font-tabular-data font-bold" [class]="m.effectivePrice === 0 ? 'text-secondary' : 'text-on-surface'">{{ m.effectivePrice === 0 ? 'FREE' : (m.effectivePrice | money) }}</span>
              </div>
              <span class="font-body-sm text-body-sm text-on-surface-variant">{{ m.description }}</span>
              <span class="font-label-code text-label-code text-on-surface-variant">{{ m.carrierLabel }}</span>
            </label>
          }
        </div>
      </div>
    </div>
  `,
})
export class ShippingSectionComponent {
  readonly cart = input.required<Cart>();
  readonly form = input.required<FormGroup>();
  readonly pickSaved = output<string>();
  readonly selectMethod = output<string>();
  readonly blur = output<void>();
}
