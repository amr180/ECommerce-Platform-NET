import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FinanceOverview } from '@core/models';

@Component({
  selector: 'app-closing-banner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @if (overview()?.closing; as c) {
      <div class="mt-space-md p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex flex-col md:flex-row items-center justify-between gap-space-md">
        <div class="flex items-center gap-space-md">
          <div class="w-10 h-10 rounded-full bg-secondary-container/50 text-on-secondary-container flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[22px]">verified</span>
          </div>
          <div>
            <div class="font-title-md text-title-md font-bold text-on-surface">{{ c.signedLabel }}</div>
            <div class="font-body-sm text-body-sm text-on-surface-variant">{{ c.detail }}</div>
          </div>
        </div>
        <div class="flex flex-wrap items-center justify-center gap-space-sm shrink-0">
          <div class="text-right hidden sm:block">
            <div class="font-label-code text-[11px] text-on-surface-variant">Next Hard Close:</div>
            <div class="font-tabular-data font-semibold text-on-surface">{{ c.nextHardCloseLabel }}</div>
          </div>
          <a [href]="auditHref()" class="px-space-md py-space-xs bg-surface-container-low hover:bg-surface-container text-on-surface font-body-md text-body-md font-medium rounded-lg transition-colors">Review Audit Notes</a>
          <button type="button" class="px-space-md py-space-xs bg-primary text-on-primary hover:bg-primary-container font-body-md text-body-md font-medium rounded-lg shadow-sm transition-colors" (click)="lock.emit()">Lock Period</button>
        </div>
      </div>
    }
  `,
})
export class ClosingBannerComponent {
  readonly overview = input<FinanceOverview | undefined>();
  readonly auditHref = input.required<string>();
  readonly lock = output<void>();
}
