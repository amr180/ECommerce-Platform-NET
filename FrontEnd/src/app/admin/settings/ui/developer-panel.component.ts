import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DeveloperSettings } from '@core/models';

@Component({
  selector: 'app-developer-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @if (data(); as d) {
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-space-lg">
        <div class="lg:col-span-2 bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
          <div class="flex items-center justify-between gap-space-sm flex-wrap">
            <div>
              <h3 class="font-title-md text-title-md font-bold text-on-surface">Subscribed Webhook Endpoints</h3>
              <p class="font-body-sm text-body-sm text-on-surface-variant">Real-time HTTP POST event dispatches to external systems.</p>
            </div>
            <button type="button" class="px-space-md py-space-xs bg-primary text-on-primary hover:bg-primary-container font-body-md font-medium rounded-lg" (click)="addWebhook.emit()">+ Register Endpoint</button>
          </div>
          @for (w of d.webhooks; track w.id) {
            <div class="p-space-md rounded-lg bg-surface-container-low flex flex-col gap-space-xs">
              <div class="flex items-center justify-between gap-space-sm flex-wrap">
                <div class="flex items-center gap-space-xs min-w-0">
                  <span class="px-1.5 py-0.5 rounded bg-primary text-on-primary font-label-code text-[10px] font-bold">{{ w.method }}</span>
                  <span class="font-tabular-data text-body-sm text-on-surface truncate">{{ w.url }}</span>
                </div>
                <span class="font-label-code text-[11px] text-secondary font-semibold">{{ w.deliverabilityLabel }}</span>
              </div>
              <div class="flex flex-wrap items-center gap-1.5">
                @for (t of w.triggers; track t) {
                  <span class="px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant font-label-code text-[10px]">{{ t }}</span>
                }
                <span class="ml-auto font-label-code text-[10px] text-outline">{{ w.signature }}</span>
              </div>
            </div>
          }
        </div>
        <div class="flex flex-col gap-space-md">
          <div class="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm">
            <h3 class="font-title-md text-title-md font-bold text-on-surface">API Access Tokens</h3>
            <div class="flex flex-col gap-space-xs mt-space-sm">
              @for (t of d.tokens; track t.id) {
                <div class="flex items-center justify-between gap-space-xs p-space-sm rounded-lg bg-surface-container-low">
                  <div class="min-w-0">
                    <div class="font-body-md font-semibold text-on-surface">{{ t.name }}</div>
                    <div class="font-tabular-data text-body-sm text-on-surface-variant truncate">{{ t.maskedValue }}</div>
                  </div>
                  <button type="button" class="text-error font-label-code text-[11px] font-semibold hover:underline" (click)="revoke.emit(t.id)">Revoke</button>
                </div>
              }
            </div>
          </div>
          <div class="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm">
            <h3 class="font-title-md text-title-md font-bold text-on-surface">Rate Limits</h3>
            <div class="flex flex-col gap-space-sm mt-space-sm">
              @for (r of d.rateLimits; track r.id) {
                <div>
                  <div class="flex justify-between font-body-sm text-on-surface"><span>{{ r.label }}</span><span class="font-tabular-data">{{ r.usageLabel }}</span></div>
                  <div class="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden mt-1"><div class="h-full rounded-full" [class]="r.percent >= 85 ? 'bg-error' : 'bg-secondary'" [style.width.%]="r.percent"></div></div>
                  <div class="font-label-code text-[10px] text-outline mt-0.5">{{ r.note }}</div>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class DeveloperPanelComponent {
  readonly data = input<DeveloperSettings | undefined>();
  readonly addWebhook = output<void>();
  readonly revoke = output<string>();
}
