import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Treasury } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';

@Component({
  selector: 'app-treasury-card',
  imports: [MoneyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <div class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col flex-1 justify-between">
      <div>
        <div class="flex items-center justify-between mb-space-sm">
          <div class="flex items-center gap-space-xs">
            <span class="material-symbols-outlined text-[20px] text-primary">account_balance_wallet</span>
            <span class="font-title-md text-title-md font-bold text-on-surface">Treasury &amp; Liquidity</span>
          </div>
          @if (treasury()?.liveLabel; as live) {
            <span class="font-label-code text-[11px] font-semibold text-secondary flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-secondary"></span> {{ live }}</span>
          }
        </div>
        <div class="space-y-space-xs mt-space-sm">
          @for (a of treasury()?.accounts ?? []; track a.id; let first = $first) {
            <div class="p-space-sm rounded-lg bg-surface-container-low flex items-center justify-between gap-space-xs">
              <div class="flex items-center gap-space-sm min-w-0">
                <div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" [class]="first ? 'bg-primary-container text-on-primary' : 'bg-surface-container-highest text-primary'">
                  <span class="material-symbols-outlined text-[18px]">{{ a.icon }}</span>
                </div>
                <div class="truncate">
                  <div class="font-body-md font-semibold text-on-surface truncate leading-none">{{ a.name }}</div>
                  <div class="font-label-code text-[11px] text-on-surface-variant leading-none mt-1 truncate">{{ a.detail }}</div>
                </div>
              </div>
              <div class="text-right pl-2 shrink-0">
                <div class="font-tabular-data font-semibold text-on-surface">{{ a.balance | money }}</div>
                <div class="font-label-code text-[10px] text-on-surface-variant">{{ a.caption }}</div>
              </div>
            </div>
          }
        </div>
      </div>
      @if (treasury(); as t) {
        <div class="pt-space-sm mt-space-sm flex items-center justify-between font-body-md">
          <span class="text-on-surface-variant">Combined liquidity</span>
          <span class="font-tabular-data font-bold text-on-surface">{{ t.combined | money }}</span>
        </div>
      }
    </div>
  `,
})
export class TreasuryCardComponent {
  readonly treasury = input<Treasury | undefined>();
}
