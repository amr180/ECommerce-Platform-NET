import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Trajectory } from '@core/models';
import { smoothPath } from '@shared/ui';

@Component({
  selector: 'app-trajectory-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <div class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between">
      <div class="flex items-center justify-between mb-space-sm">
        <div>
          <div class="font-title-md text-title-md font-bold text-on-surface">Revenue vs OPEX Trajectory</div>
          <div class="font-body-sm text-body-sm text-on-surface-variant">Monthly velocity and operating margin run-rate</div>
        </div>
        <span class="font-label-code text-[11px] px-2 py-0.5 rounded bg-surface-container text-on-surface font-medium">Monthly View</span>
      </div>
      <div class="w-full h-44 my-space-xs relative">
        @if (paths(); as p) {
          <svg class="w-full h-full overflow-visible" fill="none" viewBox="0 0 380 140" preserveAspectRatio="none" role="img" aria-label="Revenue versus operating expenses">
            <defs>
              <linearGradient id="revenueGrad" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stop-color="#006c4a" stop-opacity="0.32" />
                <stop offset="100%" stop-color="#006c4a" stop-opacity="0" />
              </linearGradient>
              <linearGradient id="opexGrad" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stop-color="#1e293b" stop-opacity="0.18" />
                <stop offset="100%" stop-color="#1e293b" stop-opacity="0" />
              </linearGradient>
            </defs>
            @for (y of [20, 60, 100]; track y) {
              <line stroke="#e5eeff" stroke-dasharray="3 3" stroke-width="1" x1="0" x2="380" [attr.y1]="y" [attr.y2]="y" vector-effect="non-scaling-stroke" />
            }
            <path [attr.d]="p.revenueArea" fill="url(#revenueGrad)" />
            <path [attr.d]="p.revenue" stroke="#006c4a" stroke-linecap="round" stroke-width="2.5" vector-effect="non-scaling-stroke" />
            <path [attr.d]="p.opexArea" fill="url(#opexGrad)" />
            <path [attr.d]="p.opex" stroke="#1e293b" stroke-dasharray="4 3" stroke-width="2" vector-effect="non-scaling-stroke" />
          </svg>
        }
      </div>
      <div class="flex flex-wrap items-center justify-between gap-space-xs pt-space-xs font-label-code text-[11px] text-on-surface-variant">
        <div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-secondary"></span><span>{{ trajectory()?.legend?.revenue }}</span></div>
        <div class="flex items-center gap-1.5"><span class="w-2.5 h-0.5 bg-primary"></span><span>{{ trajectory()?.legend?.opex }}</span></div>
      </div>
    </div>
  `,
})
export class TrajectoryCardComponent {
  readonly trajectory = input<Trajectory | undefined>();

  protected readonly paths = computed(() => {
    const pts = this.trajectory()?.points ?? [];
    if (pts.length < 2) return null;
    const max = Math.max(...pts.map((p) => Math.max(p.revenue, p.opex))) || 1;
    const xy = (key: 'revenue' | 'opex') =>
      pts.map((p, i) => [10 + (i * 360) / (pts.length - 1), 135 - (p[key] / max) * 120] as const);
    const rev = smoothPath(xy('revenue'));
    const opex = smoothPath(xy('opex'));
    return { revenue: rev, opex, revenueArea: `${rev} L 370 135 L 10 135 Z`, opexArea: `${opex} L 370 135 L 10 135 Z` };
  });
}
