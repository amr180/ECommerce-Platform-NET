import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Highlight, TrackingDetails } from '@core/models';
import { ImgFallbackDirective } from '@shared/directives/img-fallback.directive';
import { MoneyPipe } from '@shared/pipes/money.pipe';

/** Courier card, parcel contents, warranty, upsell, quick actions and assurances. */
@Component({
  selector: 'app-tracking-details',
  imports: [RouterLink, ImgFallbackDirective, MoneyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @let t = tracking();
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-space-lg items-start">
      <div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-md">
        <div class="flex items-center justify-between gap-space-xs flex-wrap">
          <h2 class="font-title-md text-title-md font-bold text-primary flex items-center gap-space-xs"><span class="material-symbols-outlined text-[22px]">radar</span> Live Transit</h2>
          @if (t.courier?.gpsLabel; as gps) { <span class="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-code text-[11px] font-bold">{{ gps }}</span> }
        </div>
        @if (t.courier; as c) {
          <div class="rounded-xl bg-surface-container-low p-space-md flex items-center gap-space-sm flex-wrap">
            <div class="w-12 h-12 rounded-xl bg-primary text-on-primary flex items-center justify-center font-label-code font-bold shrink-0">{{ c.initials }}</div>
            <div class="flex-1 min-w-[10rem]">
              <div class="font-title-md text-body-md font-bold text-primary">{{ c.name }} <span class="font-body-sm text-on-surface-variant font-normal">★ {{ c.ratingLabel }}</span></div>
              <div class="font-body-sm text-on-surface-variant">{{ c.vehicleLabel }}</div>
              <div class="font-body-sm text-secondary font-medium">{{ c.stopsAheadLabel }}</div>
              <div class="font-label-code text-[11px] text-on-surface-variant">{{ c.distanceLabel }}</div>
            </div>
            <div class="flex gap-space-xs">
              @if (c.phone) { <a [href]="'tel:' + c.phone" class="h-9 px-space-sm rounded-lg bg-surface-container-lowest font-body-sm font-medium flex items-center gap-1 hover:bg-surface-container"><span class="material-symbols-outlined text-[18px]">call</span> Call Driver</a> }
              <button type="button" class="h-9 px-space-sm rounded-lg bg-surface-container-lowest font-body-sm font-medium flex items-center gap-1 hover:bg-surface-container" (click)="courierNote.emit()"><span class="material-symbols-outlined text-[18px]">chat</span> Note</button>
            </div>
          </div>
        } @else {
          <div class="rounded-xl bg-surface-container-low p-space-md font-body-md text-on-surface-variant">A courier has not been assigned yet. You will see their live position here once your parcel is out for delivery.</div>
        }
        <div class="rounded-xl bg-primary-fixed p-space-sm flex items-start gap-space-xs">
          <span class="material-symbols-outlined text-[20px] text-primary">home</span>
          <div class="flex-1 text-body-sm"><div class="font-title-md font-bold text-primary">Active Delivery Instruction</div>
            <div class="text-on-surface-variant italic">{{ t.deliveryInstruction ? '“' + t.deliveryInstruction + '”' : 'No instruction set.' }}</div></div>
          <button type="button" class="font-label-code text-label-code text-primary underline" (click)="editInstruction.emit()">Edit</button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-space-sm">
          <button type="button" class="text-left rounded-xl bg-surface-container-low p-space-sm hover:bg-surface-container transition-colors" (click)="changeAddress.emit()"><span class="material-symbols-outlined text-[20px] text-primary">edit_location_alt</span><div class="font-title-md text-body-md font-bold text-primary mt-1">Change Drop Address</div><div class="font-body-sm text-on-surface-variant">Redirect or reschedule delivery date</div></button>
          <button type="button" class="text-left rounded-xl bg-surface-container-low p-space-sm hover:bg-surface-container transition-colors" (click)="reportDelay.emit()"><span class="material-symbols-outlined text-[20px] text-primary">warning</span><div class="font-title-md text-body-md font-bold text-primary mt-1">Report Delivery Delay</div><div class="font-body-sm text-on-surface-variant">Priority ticket with logistic operations</div></button>
          <a routerLink="/" class="text-left rounded-xl bg-surface-container-low p-space-sm hover:bg-surface-container transition-colors block"><span class="material-symbols-outlined text-[20px] text-primary">support_agent</span><div class="font-title-md text-body-md font-bold text-primary mt-1">Instant Live Support</div><div class="font-body-sm text-on-surface-variant">24/7 dedicated dispatch agent team</div></a>
        </div>
      </div>

      <div class="flex flex-col gap-space-lg">
        <div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-sm">
          <div class="flex items-center justify-between"><h2 class="font-title-md text-title-md font-bold text-primary">Package Contents ({{ t.contents.items.length }} items)</h2><span class="font-label-code text-label-code text-on-surface-variant">{{ t.contents.packageLabel }}</span></div>
          @for (i of t.contents.items; track i.productId) {
            <div class="flex items-center gap-space-sm">
              <div class="w-14 h-14 rounded-lg bg-surface-container-low overflow-hidden shrink-0"><img [appImg]="i.imageUrl" [alt]="i.name" class="w-full h-full object-cover" /></div>
              <div class="flex-1 min-w-0"><div class="font-title-md text-body-md font-bold text-primary">{{ i.name }}</div><div class="font-body-sm text-on-surface-variant">{{ i.options }}</div><div class="font-label-code text-[11px] text-outline">SKU: {{ i.sku }} • Qty: {{ i.quantity }}</div></div>
              <span class="font-tabular-data font-bold text-primary">{{ i.lineTotal | money }}</span>
            </div>
          }
          <div class="pt-space-sm border-t border-surface-container flex flex-col gap-1 font-body-md">
            <div class="flex justify-between text-on-surface-variant"><span>Subtotal</span><span class="font-tabular-data">{{ t.contents.subtotal | money }}</span></div>
            <div class="flex justify-between text-on-surface-variant"><span>Shipping</span><span class="font-tabular-data text-secondary">{{ t.contents.shippingLabel }}</span></div>
            <div class="flex justify-between text-on-surface-variant"><span>Estimated Sales Tax</span><span class="font-tabular-data">{{ t.contents.tax | money }}</span></div>
            <div class="flex justify-between items-baseline pt-1"><span class="font-title-md font-bold text-primary">Total Paid ({{ t.contents.paidWithLabel }})</span><span class="font-tabular-data text-headline-md font-bold text-primary">{{ t.contents.total | money }}</span></div>
          </div>
        </div>

        @if (t.warranty; as w) {
          <div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex items-start gap-space-sm">
            <span class="w-9 h-9 rounded-lg bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-[20px]">verified</span></span>
            <div><div class="font-title-md text-body-md font-bold text-primary">{{ w.title }}</div><div class="font-label-code text-[11px] text-on-surface-variant">{{ w.serialLabel }}</div><div class="font-body-sm text-on-surface-variant mt-1">{{ w.description }}</div></div>
          </div>
        }

        @if (t.upsell; as u) {
          <div class="rounded-xl bg-primary text-on-primary p-space-md flex flex-col gap-space-sm">
            <div class="flex items-center justify-between"><span class="font-label-code text-label-code text-secondary-fixed font-bold uppercase">Exclusive Bundle Upgrade</span><span class="px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed font-label-code text-[10px] font-bold">{{ u.badge }}</span></div>
            <div class="flex items-center gap-space-sm">
              <div class="w-16 h-16 rounded-lg bg-primary-container overflow-hidden shrink-0"><img [appImg]="u.imageUrl" [alt]="u.name" class="w-full h-full object-cover" /></div>
              <div><div class="font-title-md text-body-md font-bold">{{ u.name }}</div>
                <div class="flex items-baseline gap-space-xs"><span class="font-tabular-data text-headline-md font-bold text-secondary-fixed">{{ u.price | money }}</span><span class="line-through font-tabular-data text-on-primary-container text-body-sm">{{ u.compareAtPrice | money }}</span><span class="font-label-code text-[11px] text-on-primary-container">Code: {{ u.code }}</span></div></div>
            </div>
            <p class="font-body-sm text-primary-fixed-dim">{{ u.description }}</p>
            <button type="button" class="h-10 rounded-lg bg-secondary text-on-secondary hover:opacity-90 font-body-md font-bold flex items-center justify-center gap-1" (click)="acceptUpsell.emit()">Claim 1-Click Upgrade ({{ u.price | money }}) <span class="material-symbols-outlined text-[18px]">arrow_forward</span></button>
          </div>
        }
      </div>
    </div>

    @if (assurances().length) {
      <div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
        @for (a of assurances(); track a.title) {
          <div class="flex items-start gap-space-sm"><span class="material-symbols-outlined text-[24px] text-primary">{{ a.icon }}</span><div><div class="font-title-md text-body-md font-bold text-primary">{{ a.title }}</div><div class="font-body-sm text-on-surface-variant">{{ a.subtitle }}</div></div></div>
        }
      </div>
    }
  `,
})
export class TrackingDetailsComponent {
  readonly tracking = input.required<TrackingDetails>();
  readonly assurances = input<Highlight[]>([]);
  readonly courierNote = output<void>();
  readonly editInstruction = output<void>();
  readonly changeAddress = output<void>();
  readonly reportDelay = output<void>();
  readonly acceptUpsell = output<void>();
}
