import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export type FinanceTab = 'pnl' | 'cashflow' | 'tax' | 'reconciliation' | 'unit-economics';

@Component({
  selector: 'app-finance-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <div class="mt-space-lg flex items-center justify-between overflow-x-auto pb-1">
      <div class="flex items-center gap-space-xs bg-surface-container-low p-1 rounded-xl">
        @for (t of tabs; track t.code) {
          <button
            type="button"
            class="px-space-md py-1.5 rounded-lg font-title-md text-body-md whitespace-nowrap flex items-center gap-1.5"
            [class]="t.code === active() ? 'bg-surface-container-lowest text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors'"
            (click)="select.emit(t.code)"
          >
            <span class="material-symbols-outlined text-[18px]">{{ t.icon }}</span> {{ t.label }}
          </button>
        }
      </div>
      @if (ledgerMode()) {
        <div class="hidden xl:flex items-center gap-space-sm shrink-0 pl-space-md">
          <span class="font-label-code text-body-sm text-on-surface-variant">Ledger Mode:</span>
          <span class="px-2 py-0.5 rounded bg-surface-container text-on-surface font-label-code text-[11px] font-medium">{{ ledgerMode() }}</span>
        </div>
      }
    </div>
  `,
})
export class FinanceTabsComponent {
  readonly active = input.required<FinanceTab>();
  readonly ledgerMode = input<string | undefined>();
  readonly select = output<FinanceTab>();
  protected readonly tabs: { code: FinanceTab; label: string; icon: string }[] = [
    { code: 'pnl', label: 'Profit & Loss (P&L)', icon: 'account_balance' },
    { code: 'cashflow', label: 'Cash Flow Statement', icon: 'waterfall_chart' },
    { code: 'tax', label: 'Tax Nexus & VAT Liability', icon: 'assured_workload' },
    { code: 'reconciliation', label: 'Payment Gateway Reconciliation', icon: 'receipt_long' },
    { code: 'unit-economics', label: 'COGS & Unit Economics', icon: 'donut_large' },
  ];
}
