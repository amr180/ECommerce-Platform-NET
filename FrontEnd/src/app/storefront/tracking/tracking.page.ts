import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TrackingApi } from '@core/api/store/tracking.api';
import { StoreConfigService } from '@core/config/store-config.service';
import { errorMessage } from '@core/http/api.interceptors';
import { DialogService } from '@shared/services/dialog.service';
import { ToastService } from '@shared/services/toast.service';
import { ErrorStateComponent, SkeletonComponent } from '@shared/ui';
import { TrackingDetailsComponent } from './ui/tracking-details.component';
import { TrackingHeaderComponent } from './ui/tracking-header.component';
import { TrackingJourneyComponent } from './ui/tracking-journey.component';

@Component({
  selector: 'app-tracking-page',
  imports: [RouterLink, TrackingHeaderComponent, TrackingJourneyComponent, TrackingDetailsComponent, ErrorStateComponent, SkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="w-full bg-surface-container-low px-gutter py-space-sm">
      <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-space-sm font-label-code text-label-code text-on-surface-variant">
        <span class="flex items-center gap-1"><span class="material-symbols-outlined text-[16px] text-secondary">radar</span> LIVE TRACKING PORTAL @if (tracking.value(); as t) { / ID: {{ t.trackingId }} }</span>
        <a routerLink="/orders/track" class="text-primary font-semibold hover:underline">Track another order</a>
      </div>
    </div>
    <div class="max-w-7xl mx-auto px-gutter py-space-lg flex flex-col gap-space-lg">
      @if (tracking.error(); as err) {
        <app-error-state [error]="err" title="We could not find that order" (retry)="tracking.reload()" />
      } @else if (tracking.value(); as t) {
        <app-tracking-header [tracking]="t" [invoiceHref]="invoiceHref()" (alerts)="alerts()" />
        <app-tracking-journey [tracking]="t" />
        <app-tracking-details
          [tracking]="t"
          [assurances]="config.config()?.assurances ?? []"
          (courierNote)="courierNote()"
          (editInstruction)="editInstruction()"
          (changeAddress)="changeAddress()"
          (reportDelay)="reportDelay()"
          (acceptUpsell)="acceptUpsell()"
        />
      } @else {
        <app-skeleton height="14rem" /><app-skeleton height="18rem" />
      }
    </div>
  `,
})
export class TrackingPage {
  private readonly api = inject(TrackingApi);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);
  protected readonly config = inject(StoreConfigService);

  readonly number = input.required<string>();
  /** guests identify themselves with the email / phone of the order: /orders/APX-1/tracking?contact=… */
  readonly contact = input<string>();

  protected readonly tracking = rxResource({
    params: () => ({ n: this.number(), c: this.contact() }),
    stream: ({ params }) => this.api.details(params.n, params.c),
  });
  protected readonly invoiceHref = computed(() => this.api.invoiceLink(this.number()));

  private done = (msg: string) => ({ next: () => { this.toast.success(msg); this.tracking.reload(); }, error: (e: unknown) => this.toast.error('Request failed', errorMessage(e)) });

  protected async alerts(): Promise<void> {
    const v = await this.dialogs.form({
      title: 'SMS & WhatsApp alerts',
      fields: [
        { key: 'phone', label: 'Mobile number', value: this.tracking.value()?.alertPhone ?? '', required: true },
        { key: 'whatsapp', label: 'Also notify me on WhatsApp', type: 'checkbox' },
      ],
      confirmLabel: 'Enable alerts',
    });
    if (v) this.api.saveAlerts(this.number(), { phone: v['phone'] as string, whatsapp: v['whatsapp'] as boolean }).subscribe(this.done('Alerts enabled'));
  }
  protected async courierNote(): Promise<void> {
    const note = await this.dialogs.prompt({ title: 'Note for the courier', label: 'Message', multiline: true, confirmLabel: 'Send note' });
    if (note) this.api.sendCourierNote(this.number(), note).subscribe(this.done('Note sent to the courier'));
  }
  protected async editInstruction(): Promise<void> {
    const text = await this.dialogs.prompt({ title: 'Delivery instruction', label: 'Instruction', initial: this.tracking.value()?.deliveryInstruction ?? '', multiline: true, confirmLabel: 'Save' });
    if (text !== null) this.api.setDeliveryInstruction(this.number(), text).subscribe(this.done('Instruction saved'));
  }
  protected async changeAddress(): Promise<void> {
    const addr = await this.dialogs.prompt({ title: 'Change drop address', label: 'New address and preferred date', multiline: true, confirmLabel: 'Request change' });
    if (addr) this.api.requestAddressChange(this.number(), addr).subscribe(this.done('Change requested'));
  }
  protected async reportDelay(): Promise<void> {
    const d = await this.dialogs.prompt({ title: 'Report a delivery delay', label: 'What happened?', multiline: true, confirmLabel: 'Open ticket' });
    if (d) this.api.reportDelay(this.number(), d).subscribe(this.done('Ticket opened'));
  }
  protected acceptUpsell(): void {
    this.api.acceptUpsell(this.number()).subscribe(this.done('Upgrade added to your shipment'));
  }
}
