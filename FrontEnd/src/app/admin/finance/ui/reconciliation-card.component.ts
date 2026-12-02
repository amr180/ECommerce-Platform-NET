import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Reconciliation } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { EmptyStateComponent } from '@shared/ui';

@Component({
  selector: 'app-reconciliation-card',
  imports: [MoneyPipe, NumberFormatPipe, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <div id="reconciliation" class="xl:col-span-8 bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col scroll-mt-20">
      <div class="px-space-md py-space-sm bg-surface-container-low/60 flex flex-wrap items-center justify-between gap-space-xs">
        <div class="flex items-center gap-space-sm">
          <span class="font-title-md text-title-md font-bold text-on-surface">Payment Processor Real-Time Reconciliation</span>
          @if (data()?.liveLabel; as live) {
            <span class="font-label-code text-[11px] px-2 py-0.5 rounded-full bg-secondary-container/50 text-on-secondary-container font-semibold">{{ live }}</span>
          }
        </div>
        <button type="button" class="font-label-code text-[11px] text-primary font-medium hover:underline flex items-center gap-1" (click)="autoMatch.emit()">
          <span class="material-symbols-outlined text-[14px]">refresh</span> Force Auto-Match
        </button>
      </div>
      @if (data()?.rows?.length) {
        <div class="overflow-x-auto w-full">
          <table class="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr class="text-on-surface-variant font-label-code text-[11px] uppercase tracking-wider">
                <th class="py-2 px-space-md font-semibold">Gateway / Batch ID</th>
                <th class="py-2 px-space-sm text-right font-semibold">Gross Volume</th>
                <th class="py-2 px-space-sm text-right font-semibold">Interchange Fee</th>
                <th class="py-2 px-space-sm text-right font-semibold">Chargeback Hold</th>
                <th class="py-2 px-space-sm text-right font-semibold">Net Disbursed</th>
                <th class="py-2 px-space-md text-center font-semibold">Status</th>
              </tr>
            </thead>
            <tbody class="font-body-md text-body-md divide-y divide-surface-container">
              @for (r of data()!.rows; track r.id) {
                <tr class="hover:bg-surface-container-low/40 transition-colors">
                  <td class="py-2.5 px-space-md">
                    <div class="flex items-center gap-2">
                      <div class="w-2 h-2 rounded-full" [class]="r.status === 'mismatch' ? 'bg-error' : r.status === 'pending_post' ? 'bg-amber-500' : 'bg-secondary'"></div>
                      <div>
                        <div class="font-semibold text-on-surface">{{ r.gateway }}</div>
                        <div class="font-label-code text-[10px] text-on-surface-variant">{{ r.batchId }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="py-2.5 px-space-sm text-right font-tabular-data font-semibold text-on-surface">{{ r.grossVolume | money }}</td>
                  <td class="py-2.5 px-space-sm text-right font-tabular-data text-error">{{ -r.feeAmount | money }} <span class="text-[10px] text-on-surface-variant">({{ r.feePercent | num: { percent: true } }})</span></td>
                  <td class="py-2.5 px-space-sm text-right font-tabular-data text-on-surface-variant">{{ -r.chargebackHold | money }}</td>
                  <td class="py-2.5 px-space-sm text-right font-tabular-data font-semibold text-secondary">{{ r.netDisbursed | money }}</td>
                  <td class="py-2.5 px-space-md text-center">
                    <span
                      class="inline-flex items-center px-2 py-0.5 rounded-full font-label-code text-[10px] font-semibold"
                      [class]="r.status === 'reconciled' ? 'bg-secondary-container/40 text-on-secondary-container' : r.status === 'mismatch' ? 'bg-error-container text-on-error-container' : 'bg-tertiary-fixed text-on-tertiary-fixed-variant'"
                    >{{ r.statusLabel }}</span>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <app-empty-state icon="receipt_long" title="No settlement batches in this period" />
      }
    </div>
  `,
})
export class ReconciliationCardComponent {
  readonly data = input<Reconciliation | undefined>();
  readonly autoMatch = output<void>();
}
