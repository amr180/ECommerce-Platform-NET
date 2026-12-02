import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { SettingsOverview } from '@core/models';
import { SystemStatus } from '@core/models';

@Component({
  selector: 'app-settings-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <div class="py-space-md flex flex-col md:flex-row md:items-end justify-between gap-space-md">
      <div>
        <nav class="flex items-center gap-space-xs font-label-code text-label-code text-on-surface-variant uppercase tracking-wider mb-space-xs">
          <span>System Config</span>
          <span class="material-symbols-outlined text-[14px]">chevron_right</span>
          <span class="text-primary font-semibold">Settings &amp; Integrations</span>
        </nav>
        <div class="flex items-center gap-space-sm flex-wrap">
          <h1 class="font-headline-lg text-headline-lg font-bold text-on-surface tracking-tight">Store Configuration &amp; Ecosystem</h1>
          @if (status()?.nodeId; as node) {
            <div class="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface font-label-code text-[11px] font-medium shadow-sm">
              <span class="w-2 h-2 rounded-full bg-secondary-fixed animate-pulse"></span>
              <span>Active Prod Cluster {{ node }}</span>
            </div>
          }
        </div>
      </div>
      <div class="flex items-center gap-space-xs self-start md:self-auto">
        <button type="button" class="flex items-center gap-space-xs px-space-md py-space-xs bg-surface-container-lowest text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low font-body-md font-medium rounded-lg shadow-sm transition-colors disabled:opacity-50" [disabled]="!dirty() || saving()" (click)="revert.emit()">
          <span class="material-symbols-outlined text-[18px]">history</span><span>Revert Changes</span>
        </button>
        <button type="button" class="flex items-center gap-space-xs px-space-md py-space-xs bg-primary text-on-primary hover:bg-primary-container font-body-md font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-50" [disabled]="!dirty() || saving()" (click)="save.emit()">
          <span class="material-symbols-outlined text-[18px]">verified</span><span>{{ saving() ? 'Deploying…' : 'Save & Deploy Changes' }}</span>
        </button>
      </div>
    </div>
  `,
})
export class SettingsHeaderComponent {
  readonly status = input<SystemStatus | undefined>();
  readonly dirty = input.required<boolean>();
  readonly saving = input(false);
  readonly revert = output<void>();
  readonly save = output<void>();
  readonly overview = input<SettingsOverview | undefined>();
}

@Component({
  selector: 'app-settings-kpis',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @if (overview(); as o) {
      <div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex items-center justify-between">
        <div>
          <p class="font-label-code text-label-code text-on-surface-variant uppercase">Global Webhook Ingress</p>
          <div class="flex items-baseline gap-space-xs mt-1"><span class="font-tabular-data text-headline-md font-bold text-on-surface">{{ o.webhookIngress.percent }}%</span><span class="font-label-code text-[11px] text-secondary font-semibold">{{ o.webhookIngress.label }}</span></div>
          <p class="font-body-sm text-body-sm text-outline mt-0.5">{{ o.webhookIngress.detail }}</p>
        </div>
        <div class="w-10 h-10 rounded-lg bg-surface-container-low flex items-center justify-center text-secondary"><span class="material-symbols-outlined text-[24px]">rss_feed</span></div>
      </div>
      <div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex items-center justify-between">
        <div>
          <p class="font-label-code text-label-code text-on-surface-variant uppercase">Active Gateway Endpoints</p>
          <div class="flex items-baseline gap-space-xs mt-1"><span class="font-tabular-data text-headline-md font-bold text-on-surface">{{ o.gatewayEndpoints.label }}</span><span class="font-label-code text-[11px] text-secondary font-semibold">{{ o.gatewayEndpoints.status }}</span></div>
          <p class="font-body-sm text-body-sm text-outline mt-0.5">{{ o.gatewayEndpoints.detail }}</p>
        </div>
        <div class="w-10 h-10 rounded-lg bg-surface-container-low flex items-center justify-center text-primary"><span class="material-symbols-outlined text-[24px]">payments</span></div>
      </div>
      <div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex items-center justify-between">
        <div>
          <p class="font-label-code text-label-code text-on-surface-variant uppercase">Tax Engine Nexus</p>
          <div class="flex items-baseline gap-space-xs mt-1"><span class="font-tabular-data text-headline-md font-bold text-on-surface">{{ o.taxEngine.label }}</span><span class="font-label-code text-[11px] text-secondary font-semibold">{{ o.taxEngine.scope }}</span></div>
          <p class="font-body-sm text-body-sm text-outline mt-0.5">{{ o.taxEngine.detail }}</p>
        </div>
        <div class="w-10 h-10 rounded-lg bg-surface-container-low flex items-center justify-center text-primary"><span class="material-symbols-outlined text-[24px]">receipt_long</span></div>
      </div>
      <div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex items-center justify-between">
        <div>
          <p class="font-label-code text-label-code text-on-surface-variant uppercase">Access Policy</p>
          <div class="flex items-baseline gap-space-xs mt-1"><span class="font-tabular-data text-headline-md font-bold text-on-surface">{{ o.accessPolicy.percent }}%</span><span class="font-label-code text-[11px] text-secondary font-semibold">{{ o.accessPolicy.status }}</span></div>
          <p class="font-body-sm text-body-sm text-outline mt-0.5">{{ o.accessPolicy.detail }}</p>
        </div>
        <div class="w-10 h-10 rounded-lg bg-surface-container-low flex items-center justify-center text-secondary"><span class="material-symbols-outlined text-[24px]">admin_panel_settings</span></div>
      </div>
    } @else {
      @for (i of [1, 2, 3, 4]; track i) {
        <div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm h-[110px] animate-pulse"></div>
      }
    }
  `,
})
export class SettingsKpisComponent {
  readonly overview = input<SettingsOverview | undefined>();
}

export type SettingsTab = 'payments' | 'shipping' | 'taxes' | 'team' | 'developer';

@Component({
  selector: 'app-settings-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <div class="flex items-center gap-space-xs overflow-x-auto pb-space-xs mb-space-lg" role="tablist">
      @for (t of tabs; track t.code) {
        <button
          type="button"
          role="tab"
          class="flex items-center gap-space-xs px-space-md py-space-xs rounded-xl font-title-md text-body-md transition-all whitespace-nowrap shadow-sm"
          [class]="t.code === active() ? 'bg-primary text-on-primary' : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface'"
          [attr.aria-selected]="t.code === active()"
          (click)="select.emit(t.code)"
        >
          <span class="material-symbols-outlined text-[18px]">{{ t.icon }}</span><span>{{ t.label }}</span>
        </button>
      }
    </div>
  `,
})
export class SettingsTabsComponent {
  readonly active = input.required<SettingsTab>();
  readonly select = output<SettingsTab>();
  protected readonly tabs: { code: SettingsTab; label: string; icon: string }[] = [
    { code: 'payments', label: 'Payment Gateways & Payouts', icon: 'account_balance_wallet' },
    { code: 'shipping', label: 'Shipping & Fulfillment Carriers', icon: 'local_shipping' },
    { code: 'taxes', label: 'Taxes & Compliance', icon: 'receipt_long' },
    { code: 'team', label: 'Team & Permissions', icon: 'group' },
    { code: 'developer', label: 'Developer & Webhooks', icon: 'terminal' },
  ];
}
