import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Statement } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { SkeletonComponent } from '@shared/ui';

/** Renders any financial statement (P&L, cash flow, unit economics) from the same row model. */
@Component({
  selector: 'app-statement-table',
  imports: [MoneyPipe, NumberFormatPipe, SkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <div class="xl:col-span-8 bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
      <div class="px-space-md py-space-sm bg-surface-container-low/60 flex flex-wrap items-center justify-between gap-space-xs">
        <div class="flex items-center gap-space-sm min-w-0">
          <span class="font-title-md text-title-md font-bold text-on-surface">{{ statement()?.title ?? 'Financial statement' }}</span>
          @if (statement(); as s) {
            <span class="font-label-code text-[11px] px-2 py-0.5 rounded bg-surface-container text-on-surface-variant">{{ s.periodLabel }}</span>
          }
        </div>
        <span class="font-label-code text-[11px] text-on-surface-variant">{{ statement()?.unitLabel }}</span>
      </div>

      @if (statement(); as s) {
        <div class="overflow-x-auto w-full">
          <table class="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr class="text-on-surface-variant font-label-code text-[11px] uppercase tracking-wider">
                <th class="py-2 px-space-md font-semibold">Account / Financial Line Item</th>
                <th class="py-2 px-space-sm text-right font-semibold">Prior</th>
                <th class="py-2 px-space-sm text-right font-semibold">Actual</th>
                <th class="py-2 px-space-sm text-right font-semibold">Variance</th>
                <th class="py-2 px-space-sm text-right font-semibold">Var (%)</th>
                <th class="py-2 px-space-md text-right font-semibold">% Rev</th>
              </tr>
            </thead>
            <tbody class="font-body-md text-body-md divide-y divide-surface-container">
              @for (l of s.lines; track l.key) {
                @switch (l.kind) {
                  @case ('section') {
                    <tr class="bg-surface-container-low/30 font-semibold text-primary">
                      <td class="py-2 px-space-md flex items-center gap-1.5" colspan="6">
                        <span class="material-symbols-outlined text-[16px] text-secondary">arrow_drop_down</span>
                        <span>{{ l.label }}</span>
                      </td>
                    </tr>
                  }
                  @case ('line') {
                    <tr class="hover:bg-surface-container-low/50 transition-colors">
                      <td class="py-2 px-space-md pl-8 text-on-surface">{{ l.label }}</td>
                      <td class="py-2 px-space-sm text-right font-tabular-data text-on-surface-variant">{{ l.prior | money }}</td>
                      <td class="py-2 px-space-sm text-right font-tabular-data font-semibold text-on-surface">{{ l.current | money }}</td>
                      <td class="py-2 px-space-sm text-right font-tabular-data" [class]="l.favorable ? 'text-secondary' : 'text-error'">{{ l.variance | money: { signed: true } }}</td>
                      <td class="py-2 px-space-sm text-right font-tabular-data" [class]="l.favorable ? 'text-secondary' : 'text-error'">{{ l.variancePercent | num: { percent: true, signed: true } }}</td>
                      <td class="py-2 px-space-md text-right font-tabular-data text-on-surface-variant">{{ l.percentOfRevenue | num: { percent: true } }}</td>
                    </tr>
                  }
                  @case ('subtotal') {
                    <tr class="bg-surface-container-low/40 font-semibold font-tabular-data">
                      <td class="py-2 px-space-md text-on-surface">{{ l.label }}</td>
                      <td class="py-2 px-space-sm text-right text-on-surface-variant">{{ l.prior | money }}</td>
                      <td class="py-2 px-space-sm text-right text-on-surface">{{ l.current | money }}</td>
                      <td class="py-2 px-space-sm text-right" [class]="l.favorable ? 'text-secondary' : 'text-error'">{{ l.variance | money: { signed: true } }}</td>
                      <td class="py-2 px-space-sm text-right" [class]="l.favorable ? 'text-secondary' : 'text-error'">{{ l.variancePercent | num: { percent: true, signed: true } }}</td>
                      <td class="py-2 px-space-md text-right text-on-surface">{{ l.percentOfRevenue | num: { percent: true } }}</td>
                    </tr>
                  }
                  @case ('total') {
                    <tr class="bg-primary text-on-primary font-semibold font-tabular-data">
                      <td class="py-3 px-space-md uppercase tracking-wide">{{ l.label }}</td>
                      <td class="py-3 px-space-sm text-right text-primary-fixed-dim">{{ l.prior | money }}</td>
                      <td class="py-3 px-space-sm text-right font-bold text-secondary-fixed">{{ l.current | money }}</td>
                      <td class="py-3 px-space-sm text-right text-secondary-fixed">{{ l.variance | money: { signed: true } }}</td>
                      <td class="py-3 px-space-sm text-right text-secondary-fixed">{{ l.variancePercent | num: { percent: true, signed: true } }}</td>
                      <td class="py-3 px-space-md text-right font-bold text-on-primary">{{ l.percentOfRevenue | num: { percent: true } }}</td>
                    </tr>
                  }
                }
              }
            </tbody>
          </table>
        </div>
        <div class="p-space-sm bg-surface-container-lowest flex flex-wrap items-center justify-between gap-space-xs text-body-sm text-on-surface-variant">
          <span class="font-label-code text-[11px] truncate">{{ s.auditHash ? 'Audit Hash: ' + s.auditHash : '' }}</span>
          <div class="flex items-center gap-space-sm">
            <button type="button" class="hover:text-on-surface font-medium flex items-center gap-1" (click)="print()">
              <span class="material-symbols-outlined text-[16px]">print</span> Print Statement
            </button>
            <span class="text-outline">·</span>
            <a [href]="csvHref()" class="hover:text-on-surface font-medium flex items-center gap-1">
              <span class="material-symbols-outlined text-[16px]">table_chart</span> Raw CSV
            </a>
          </div>
        </div>
      } @else {
        <div class="p-space-md flex flex-col gap-space-sm"><app-skeleton height="28rem" /></div>
      }
    </div>
  `,
})
export class StatementTableComponent {
  readonly statement = input<Statement | undefined>();
  readonly csvHref = input.required<string>();
  protected print(): void {
    window.print();
  }
}
