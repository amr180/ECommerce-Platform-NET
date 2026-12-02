import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TaxLiability } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';

@Component({
  selector: 'app-tax-liability-card',
  imports: [MoneyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <div id="tax" class="xl:col-span-4 bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between scroll-mt-20">
      <div>
        <div class="flex items-center justify-between mb-space-sm">
          <div class="flex items-center gap-space-xs">
            <span class="material-symbols-outlined text-[20px] text-primary">gavel</span>
            <span class="font-title-md text-title-md font-bold text-on-surface">Tax Nexus &amp; Remittance</span>
          </div>
          @if (data()?.periodLabel; as p) {
            <span class="font-label-code text-[11px] px-2 py-0.5 rounded bg-surface-container text-on-surface">{{ p }}</span>
          }
        </div>
        <div class="space-y-space-sm mt-space-sm">
          @for (i of data()?.items ?? []; track i.name) {
            <div class="p-space-sm rounded-lg bg-surface-container-low">
              <div class="flex items-center justify-between gap-space-xs">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="font-label-code text-[11px] font-semibold px-1.5 py-0.5 rounded bg-surface-container text-on-surface">{{ i.region }}</span>
                  <span class="font-body-md font-semibold text-on-surface truncate">{{ i.name }}</span>
                </div>
                <span class="font-tabular-data font-semibold text-on-surface shrink-0">{{ i.amount | money: { currency: i.currency } }}</span>
              </div>
              <div class="flex items-center justify-between gap-space-xs text-body-sm text-on-surface-variant mt-1.5">
                <span>{{ i.detail }}</span>
                <span class="font-label-code text-[11px] text-secondary font-medium shrink-0">{{ i.statusLabel }}</span>
              </div>
              <div class="w-full bg-surface-container-high h-1 rounded-full overflow-hidden mt-2">
                <div class="bg-primary h-full rounded-full" [style.width.%]="i.progressPercent"></div>
              </div>
            </div>
          }
        </div>
      </div>
      @if (data()?.provisionLabel; as prov) {
        <div class="pt-space-sm flex items-center justify-between text-body-sm"><span class="text-on-surface-variant">Tax Provision Escrow Status:</span><span class="font-semibold text-secondary">{{ prov }}</span></div>
      }
    </div>
  `,
})
export class TaxLiabilityCardComponent {
  readonly data = input<TaxLiability | undefined>();
}
