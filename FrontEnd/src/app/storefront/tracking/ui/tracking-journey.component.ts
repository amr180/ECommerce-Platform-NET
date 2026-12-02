import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { TrackingDetails } from '@core/models';

@Component({
  selector: 'app-tracking-journey',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @let t = tracking();
    <div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-md">
      <div class="flex flex-wrap items-start justify-between gap-space-sm">
        <div>
          <h2 class="font-headline-md text-headline-md font-bold text-primary">Fulfillment Journey</h2>
          <div class="font-body-sm text-body-sm text-on-surface-variant">Live telemetry synced via courier network (Updated {{ t.lastUpdatedLabel }})</div>
        </div>
        <span class="font-label-code text-label-code text-secondary font-bold uppercase flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-secondary"></span> {{ t.stageSummary }}</span>
      </div>

      <ol class="grid grid-cols-1 md:grid-flow-col md:auto-cols-fr gap-space-md">
        @for (s of t.stages; track s.key; let last = $last) {
          <li class="relative flex md:flex-col gap-space-sm md:gap-space-xs">
            <div class="flex md:items-center md:w-full gap-space-xs">
              <span class="w-10 h-10 rounded-full flex items-center justify-center shrink-0" [class]="s.state === 'done' ? 'bg-secondary text-on-secondary' : s.state === 'current' ? 'bg-primary text-secondary-fixed ring-2 ring-secondary' : 'bg-surface-container-high text-outline'">
                <span class="material-symbols-outlined text-[20px]">{{ s.state === 'done' ? 'check' : s.icon }}</span>
              </span>
              @if (!last) {
                <span class="hidden md:block flex-1 h-0.5 rounded" [class]="s.state === 'done' ? 'bg-secondary' : 'bg-surface-container-high'"></span>
              }
            </div>
            <div class="min-w-0">
              <div class="font-title-md text-body-md font-bold" [class]="s.state === 'upcoming' ? 'text-outline' : s.state === 'current' ? 'text-secondary' : 'text-primary'">{{ s.label }}</div>
              <div class="font-label-code text-[11px] text-on-surface-variant">{{ s.timestampLabel }}</div>
              <div class="font-body-sm text-body-sm" [class]="s.state === 'current' ? 'text-secondary' : 'text-on-surface-variant'">{{ s.detail }}</div>
            </div>
          </li>
        }
      </ol>

      <div class="rounded-xl bg-surface-container-low">
        <button type="button" class="w-full px-space-md py-space-sm flex items-center justify-between font-title-md text-body-md text-primary" (click)="open.set(!open())" [attr.aria-expanded]="open()">
          <span class="flex items-center gap-space-xs"><span class="material-symbols-outlined text-[18px]">history</span> Detailed Scanning Telemetry &amp; Checkpoints ({{ t.events.length }} events)</span>
          <span class="material-symbols-outlined transition-transform" [class.rotate-180]="open()">expand_more</span>
        </button>
        @if (open()) {
          <ul class="px-space-md pb-space-md flex flex-col gap-space-sm">
            @for (e of t.events; track $index) {
              <li class="flex gap-space-sm">
                <span class="font-label-code text-[11px] text-on-surface-variant w-32 shrink-0">{{ e.occurredAtLabel }}</span>
                <div><div class="font-body-md text-on-surface font-medium">{{ e.title }}</div>@if (e.detail) { <div class="font-body-sm text-on-surface-variant">{{ e.detail }}</div> }</div>
              </li>
            }
          </ul>
        }
      </div>
    </div>
  `,
})
export class TrackingJourneyComponent {
  readonly tracking = input.required<TrackingDetails>();
  protected readonly open = signal(false);
}
