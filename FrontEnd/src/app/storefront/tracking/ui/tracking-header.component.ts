import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TrackingDetails } from '@core/models';

@Component({
  selector: 'app-tracking-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @let t = tracking();
    <div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-md">
      <div class="flex flex-wrap items-start justify-between gap-space-md">
        <div class="flex items-center gap-space-sm min-w-0">
          <div class="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-secondary-fixed text-[26px]">local_shipping</span></div>
          <div class="min-w-0">
            <div class="flex items-center gap-space-xs flex-wrap">
              <h1 class="font-headline-md text-headline-md font-bold text-primary">Order #{{ t.orderNumber }}</h1>
              @if (t.priorityLabel) {
                <span class="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-code text-[11px] font-bold flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-secondary"></span> {{ t.priorityLabel }}</span>
              }
            </div>
            <div class="font-body-sm text-body-sm text-on-surface-variant">Purchased on {{ t.placedAtLabel }} • Dispatch Warehouse: {{ t.warehouseLabel }}</div>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-space-xs">
          <a [href]="invoiceHref()" class="h-9 px-space-sm rounded-lg bg-surface-container-low text-on-surface font-body-sm font-medium hover:bg-surface-container flex items-center gap-1"><span class="material-symbols-outlined text-[18px]">description</span> Tax Invoice</a>
          <button type="button" class="h-9 px-space-sm rounded-lg bg-surface-container-low text-on-surface font-body-sm font-medium hover:bg-surface-container flex items-center gap-1" (click)="print()"><span class="material-symbols-outlined text-[18px]">print</span> Print Slip</button>
          <button type="button" class="h-9 px-space-sm rounded-lg bg-primary text-on-primary font-body-sm font-medium hover:bg-primary-container flex items-center gap-1" (click)="alerts.emit()"><span class="material-symbols-outlined text-[18px]">notifications_active</span> Get SMS Alerts</button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-space-sm">
        <div class="rounded-xl bg-surface-container-low p-space-md">
          <div class="flex items-center justify-between font-label-code text-label-code text-on-surface-variant uppercase"><span>Estimated Drop-off</span><span class="material-symbols-outlined text-[18px] text-secondary">schedule</span></div>
          <div class="font-headline-md text-headline-md font-bold text-primary mt-1">{{ t.eta.headline }}</div>
          <div class="font-label-code text-label-code text-secondary mt-1">{{ t.eta.window }}</div>
        </div>
        <div class="rounded-xl bg-surface-container-low p-space-md">
          <div class="flex items-center justify-between font-label-code text-label-code text-on-surface-variant uppercase"><span>Carrier &amp; Airway Bill</span><span class="material-symbols-outlined text-[18px]">{{ t.carrier.icon }}</span></div>
          <div class="font-title-md text-title-md font-bold text-primary mt-1">{{ t.carrier.title }}</div>
          <div class="font-label-code text-label-code text-on-surface-variant mt-1 flex items-center gap-1">AWB: {{ t.carrier.trackingNumber }}
            <button type="button" class="hover:text-primary" (click)="copy(t.carrier.trackingNumber)" aria-label="Copy tracking number"><span class="material-symbols-outlined text-[14px]">content_copy</span></button>
          </div>
        </div>
        <div class="rounded-xl bg-surface-container-low p-space-md">
          <div class="flex items-center justify-between font-label-code text-label-code text-on-surface-variant uppercase"><span>Destination Hub</span><span class="material-symbols-outlined text-[18px] text-secondary">location_on</span></div>
          <div class="font-title-md text-title-md font-bold text-primary mt-1">{{ t.destination.line1 }}</div>
          <div class="font-body-sm text-on-surface-variant mt-1">{{ t.destination.line2 }}</div>
        </div>
      </div>
    </div>
  `,
})
export class TrackingHeaderComponent {
  readonly tracking = input.required<TrackingDetails>();
  readonly invoiceHref = input.required<string>();
  readonly alerts = output<void>();
  protected print(): void {
    window.print();
  }
  protected copy(text: string): void {
    void navigator.clipboard?.writeText(text);
  }
}
