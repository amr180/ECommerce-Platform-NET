import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FinanceOverview } from '@core/models';
import { DeltaPipe } from '@shared/pipes/delta.pipe';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { trendIcon } from '@shared/ui';

@Component({
  selector: 'app-finance-kpis',
  imports: [DeltaPipe, MoneyPipe, NumberFormatPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @if (overview(); as o) {
      @let k = o.kpis;
      <div class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm relative overflow-hidden flex flex-col justify-between">
        <div class="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-secondary/5 pointer-events-none"></div>
        <div class="flex items-start justify-between">
          <span class="font-label-code text-[11px] font-semibold tracking-wider text-on-surface-variant uppercase">Net Profit Margin</span>
          <span class="px-1.5 py-0.5 rounded font-label-code text-[11px] font-medium bg-secondary-container/40 text-on-secondary-container flex items-center gap-0.5">
            <span class="material-symbols-outlined text-[14px]">{{ icon(k.netProfit.delta.value) }}</span> {{ k.netProfit.delta | delta }} {{ k.netProfit.delta.comparedTo }}
          </span>
        </div>
        <div class="mt-space-sm mb-space-xs">
          <div class="font-tabular-data text-headline-lg font-bold text-on-surface tracking-tight">{{ k.netProfit.value | money }}</div>
          <div class="flex flex-wrap items-center gap-space-xs font-body-sm text-body-sm text-on-surface-variant mt-1">
            <span>Actual Margin: <strong class="text-secondary font-semibold font-tabular-data">{{ k.netProfit.marginPercent | num: { percent: true } }}</strong></span>
            <span class="text-outline">·</span>
            <span>Target: <span class="font-tabular-data">{{ k.netProfit.targetPercent | num: { percent: true } }}</span></span>
          </div>
        </div>
        <div class="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden mt-space-xs">
          <div class="bg-secondary h-full rounded-full" [style.width.%]="min(100, (k.netProfit.marginPercent / (k.netProfit.targetPercent * 1.25)) * 100)"></div>
        </div>
      </div>

      <div class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm relative overflow-hidden flex flex-col justify-between">
        <div class="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-primary/5 pointer-events-none"></div>
        <div class="flex items-start justify-between">
          <span class="font-label-code text-[11px] font-semibold tracking-wider text-on-surface-variant uppercase">Gross Merchandise Value</span>
          <span class="px-1.5 py-0.5 rounded font-label-code text-[11px] font-medium bg-secondary-container/40 text-on-secondary-container flex items-center gap-0.5">
            <span class="material-symbols-outlined text-[14px]">{{ icon(k.gmv.delta.value) }}</span> {{ k.gmv.delta | delta }} {{ k.gmv.delta.comparedTo }}
          </span>
        </div>
        <div class="mt-space-sm">
          <div class="font-tabular-data text-headline-lg font-bold text-on-surface tracking-tight">{{ k.gmv.value | money }}</div>
          <div class="flex flex-wrap items-center gap-space-xs font-body-sm text-body-sm text-on-surface-variant mt-1">
            <span>Orders Processed: <strong class="text-on-surface font-semibold font-tabular-data">{{ k.gmv.orders | num }}</strong></span>
            <span class="text-outline">·</span>
            <span>AOV: <span class="font-tabular-data">{{ k.gmv.aov | money }}</span></span>
          </div>
        </div>
      </div>

      <div class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm relative overflow-hidden flex flex-col justify-between">
        <div class="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-surface-container-high pointer-events-none"></div>
        <div class="flex items-start justify-between">
          <span class="font-label-code text-[11px] font-semibold tracking-wider text-on-surface-variant uppercase">Operational Expenses (OPEX)</span>
          <span class="px-1.5 py-0.5 rounded font-label-code text-[11px] font-medium flex items-center gap-0.5" [class]="k.opex.delta.trend === 'negative' ? 'bg-error-container text-on-error-container' : 'bg-secondary-container/40 text-on-secondary-container'">
            <span class="material-symbols-outlined text-[14px]">{{ icon(k.opex.delta.value, 'arrow') }}</span> {{ k.opex.delta | delta }} {{ k.opex.delta.comparedTo }}
          </span>
        </div>
        <div class="mt-space-sm">
          <div class="font-tabular-data text-headline-lg font-bold text-on-surface tracking-tight">{{ k.opex.value | money }}</div>
          <div class="flex flex-wrap items-center gap-space-xs font-body-sm text-body-sm text-on-surface-variant mt-1">
            <span>Monthly Burn: <strong class="text-on-surface font-semibold font-tabular-data">{{ k.opex.monthlyBurn | money: { compact: true } }}</strong></span>
            <span class="text-outline">·</span>
            <span>{{ k.opex.runwayLabel }}</span>
          </div>
        </div>
      </div>

      <div class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm relative overflow-hidden flex flex-col justify-between">
        <div class="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-secondary-fixed/20 pointer-events-none"></div>
        <div class="flex items-start justify-between">
          <span class="font-label-code text-[11px] font-semibold tracking-wider text-on-surface-variant uppercase">Disbursed Payouts &amp; Escrow</span>
          <span class="px-1.5 py-0.5 rounded font-label-code text-[11px] font-medium bg-surface-container text-on-surface-variant flex items-center gap-0.5">
            <span class="material-symbols-outlined text-[14px]">sync</span> {{ k.payouts.cadenceLabel }}
          </span>
        </div>
        <div class="mt-space-sm mb-space-xs">
          <div class="font-tabular-data text-headline-lg font-bold text-on-surface tracking-tight">{{ k.payouts.value | money }}</div>
          <div class="flex flex-wrap items-center gap-space-xs font-body-sm text-body-sm text-on-surface-variant mt-1">
            <span>Escrow Hold: <strong class="text-on-surface font-semibold font-tabular-data">{{ k.payouts.escrowHold | money: { decimals: 0 } }}</strong></span>
            <span class="text-outline">·</span>
            <span>{{ k.payouts.reconciledPercent | num: { percent: true, decimals: 2 } }} Reconciled</span>
          </div>
        </div>
        <div class="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden mt-space-xs">
          <div class="bg-secondary-fixed-dim h-full rounded-full" [style.width.%]="k.payouts.reconciledPercent"></div>
        </div>
      </div>
    } @else {
      @for (i of [1, 2, 3, 4]; track i) {
        <div class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm h-[150px] animate-pulse"></div>
      }
    }
  `,
})
export class FinanceKpisComponent {
  readonly overview = input<FinanceOverview | undefined>();
  protected readonly min = Math.min;
  protected icon(value: number, style: 'trending' | 'arrow' = 'trending'): string {
    return trendIcon({ value }, style);
  }
}
