import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FinanceOverview } from '@core/models';

@Component({
  selector: 'app-finance-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md py-space-md">
      <div class="flex flex-col gap-space-xs min-w-0">
        <div class="flex items-center gap-space-xs text-on-surface-variant font-label-code text-label-code">
          <span>System Config</span>
          <span class="material-symbols-outlined text-[14px]">chevron_right</span>
          <span class="text-on-surface font-semibold">Financial Accounting &amp; P&amp;L Ledger</span>
        </div>
        <div class="flex flex-wrap items-center gap-space-sm mt-1">
          <h1 class="font-headline-lg text-headline-lg text-on-surface tracking-tight">P&amp;L &amp; Cash Flow Statement</h1>
          @if (overview()?.complianceLabel; as label) {
            <div class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-secondary-container/40 text-on-secondary-container font-label-code text-[11px] font-semibold">
              <span class="w-1.5 h-1.5 rounded-full bg-secondary"></span>
              <span>{{ label }}</span>
            </div>
          }
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-space-sm">
        <div class="flex items-center bg-surface-container-lowest rounded-lg p-0.5 shadow-sm">
          @for (c of currencies(); track c) {
            <button
              type="button"
              class="px-2.5 py-1 font-label-code text-label-code rounded-DEFAULT"
              [class]="c === currency() ? 'bg-primary text-on-primary font-medium' : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors'"
              (click)="currencyChange.emit(c)"
            >{{ c }}</button>
          }
        </div>

        <label class="flex items-center bg-surface-container-lowest px-space-sm py-1.5 rounded-lg shadow-sm">
          <span class="material-symbols-outlined text-[16px] text-on-surface-variant mr-1.5">calendar_today</span>
          <select class="bg-transparent font-body-md text-body-md font-medium text-on-surface outline-none cursor-pointer max-w-[14rem]" (change)="periodChange.emit($any($event.target).value)">
            @for (p of overview()?.periods ?? []; track p.code) {
              <option [value]="p.code" [selected]="p.code === overview()?.period">{{ p.label }} · {{ p.compareLabel }}</option>
            }
          </select>
        </label>

        <a [href]="auditHref()" class="flex items-center gap-space-xs px-space-md py-1.5 bg-surface-container-lowest text-primary hover:bg-surface-container-low rounded-lg font-body-md text-body-md font-medium shadow-sm transition-colors">
          <span class="material-symbols-outlined text-[18px]">file_download</span>
          <span class="hidden sm:inline">Export Audit Package</span>
        </a>
        <button type="button" class="flex items-center gap-space-xs px-space-md py-1.5 bg-primary text-on-primary hover:bg-primary-container rounded-lg font-body-md text-body-md font-medium shadow-sm transition-colors" (click)="schedule.emit()">
          <span class="material-symbols-outlined text-[18px]">lock_clock</span>
          <span>Schedule Closing Run</span>
        </button>
      </div>
    </div>
  `,
})
export class FinanceHeaderComponent {
  readonly overview = input<FinanceOverview | undefined>();
  readonly currencies = input<string[]>([]);
  readonly currency = input.required<string>();
  readonly auditHref = input.required<string>();
  readonly currencyChange = output<string>();
  readonly periodChange = output<string>();
  readonly schedule = output<void>();
}
