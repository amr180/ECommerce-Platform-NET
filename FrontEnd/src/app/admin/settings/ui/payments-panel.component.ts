import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { PaymentSettings, SettingsPatch } from '@core/models';
import { SparklineComponent, ToggleComponent } from '@shared/ui';

@Component({
  selector: 'app-payments-panel',
  imports: [ToggleComponent, SparklineComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @if (data(); as d) {
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-space-lg">
        <div class="lg:col-span-2 flex flex-col gap-space-md">
          @for (g of d.gateways; track g.id) {
            <div class="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
              <div class="flex items-start justify-between flex-wrap gap-space-sm">
                <div class="flex items-center gap-space-md min-w-0">
                  <div class="w-12 h-12 rounded-xl bg-primary-fixed text-on-primary-fixed flex items-center justify-center font-bold text-headline-md tracking-tighter shrink-0">{{ g.initials }}</div>
                  <div class="min-w-0">
                    <div class="flex items-center gap-space-xs flex-wrap">
                      <h3 class="font-title-md text-title-md font-bold text-on-surface">{{ g.name }}</h3>
                      <span class="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-code text-[10px] font-semibold">{{ g.badge }}</span>
                    </div>
                    <p class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{{ g.description }}</p>
                  </div>
                </div>
                <div class="flex items-center gap-space-sm">
                  <span class="font-label-code text-label-code text-on-surface-variant">Live Mode</span>
                  <app-toggle [checked]="live(g.id, g.liveMode)" [label]="'Live mode for ' + g.name" (changed)="setLive(g.id, $event)" />
                </div>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-space-sm bg-surface-container-low rounded-lg p-space-md">
                @for (f of g.facts; track f.label) {
                  <div>
                    <span class="font-label-code text-[11px] uppercase text-outline">{{ f.label }}</span>
                    <p class="font-tabular-data text-body-sm text-on-surface font-medium truncate mt-0.5">{{ f.value }}</p>
                  </div>
                }
              </div>
              <div class="flex items-center justify-between flex-wrap gap-space-xs pt-space-xs">
                <div class="flex flex-wrap items-center gap-space-md text-body-sm text-on-surface-variant">
                  @for (t of g.tags; track t) {
                    <span class="flex items-center gap-1"><span class="material-symbols-outlined text-[16px] text-secondary">check_circle</span> {{ t }}</span>
                  }
                </div>
              </div>
            </div>
          }

          @if (d.wallets.length) {
            <div class="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-sm">
              <h3 class="font-title-md text-title-md font-bold text-on-surface">Digital Wallets &amp; BNPL</h3>
              @for (w of d.wallets; track w.id) {
                <div class="flex items-center justify-between gap-space-sm py-space-xs">
                  <div class="flex items-center gap-space-sm min-w-0">
                    <div class="w-10 h-10 rounded-lg bg-surface-container-low flex items-center justify-center text-primary shrink-0">
                      @if (w.icon) { <span class="material-symbols-outlined text-[22px]">{{ w.icon }}</span> } @else { <span class="font-bold">{{ w.initials }}</span> }
                    </div>
                    <div class="min-w-0">
                      <div class="font-body-md font-semibold text-on-surface">{{ w.name }}</div>
                      <div class="font-body-sm text-body-sm text-on-surface-variant truncate">{{ w.description }}</div>
                    </div>
                  </div>
                  <app-toggle [checked]="walletOn(w.id, w.enabled)" [label]="'Enable ' + w.name" (changed)="setWallet(w.id, $event)" />
                </div>
              }
            </div>
          }
        </div>

        <div class="flex flex-col gap-space-md">
          <div class="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm">
            <h3 class="font-title-md text-title-md font-bold text-on-surface">Payout Distribution Rules</h3>
            <p class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{{ d.payoutDescription }}</p>
            <div class="flex flex-col gap-space-sm mt-space-md">
              @for (r of d.payoutRules; track r.id) {
                <div>
                  <div class="flex justify-between font-body-sm text-on-surface"><span>{{ r.label }}</span><span class="font-tabular-data font-semibold">{{ r.percent }}%</span></div>
                  <div class="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden mt-1"><div class="bg-primary h-full rounded-full" [style.width.%]="r.percent"></div></div>
                </div>
              }
            </div>
            @if (d.safetyLock) {
              <div class="mt-space-md p-space-sm rounded-lg bg-surface-container-low flex items-start gap-space-xs text-body-sm text-on-surface-variant">
                <span class="material-symbols-outlined text-[18px] text-secondary">lock</span><span>{{ d.safetyLock }}</span>
              </div>
            }
          </div>
          <div class="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm">
            <h3 class="font-title-md text-title-md font-bold text-on-surface">Gateway Latency</h3>
            <app-sparkline class="w-full h-16 text-secondary mt-space-xs" [values]="d.latency.points" />
            <div class="flex justify-between font-label-code text-[11px] text-on-surface-variant mt-1"><span>{{ d.latency.averageLabel }}</span><span class="text-secondary font-semibold">{{ d.latency.uptimeLabel }}</span></div>
          </div>
        </div>
      </div>
    }
  `,
})
export class PaymentsPanelComponent {
  readonly data = input<PaymentSettings | undefined>();
  readonly draft = input<SettingsPatch>({});
  readonly patch = output<SettingsPatch>();
  private readonly gateways = computed(() => this.draft().gateways ?? {});
  private readonly wallets = computed(() => this.draft().wallets ?? {});
  protected live(id: string, current: boolean): boolean {
    return this.gateways()[id]?.liveMode ?? current;
  }
  protected walletOn(id: string, current: boolean): boolean {
    return this.wallets()[id]?.enabled ?? current;
  }
  protected setLive(id: string, liveMode: boolean): void {
    this.patch.emit({ gateways: { [id]: { liveMode } } });
  }
  protected setWallet(id: string, enabled: boolean): void {
    this.patch.emit({ wallets: { [id]: { enabled } } });
  }
}
