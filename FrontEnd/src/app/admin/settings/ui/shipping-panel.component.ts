import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { SettingsPatch, ShippingSettings } from '@core/models';
import { ToggleComponent } from '@shared/ui';

@Component({
  selector: 'app-shipping-panel',
  imports: [ToggleComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @if (data(); as d) {
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-space-lg">
        <div class="lg:col-span-2 flex flex-col gap-space-md">
          @for (c of d.carriers; track c.id) {
            <div class="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
              <div class="flex items-start justify-between flex-wrap gap-space-sm">
                <div class="flex items-center gap-space-md min-w-0">
                  <div class="w-12 h-12 rounded-xl bg-primary-fixed text-on-primary-fixed flex items-center justify-center font-bold text-title-md tracking-tighter shrink-0">{{ c.initials }}</div>
                  <div class="min-w-0">
                    <div class="flex items-center gap-space-xs flex-wrap">
                      <h3 class="font-title-md text-title-md font-bold text-on-surface">{{ c.name }}</h3>
                      <span class="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-code text-[10px] font-semibold">{{ c.badge }}</span>
                    </div>
                    <p class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{{ c.description }}</p>
                  </div>
                </div>
                <app-toggle [checked]="on(c.id, c.enabled)" [label]="'Enable ' + c.name" (changed)="setCarrier(c.id, $event)" />
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-space-sm bg-surface-container-low rounded-lg p-space-md">
                @for (f of c.facts; track f.label) {
                  <div>
                    <span class="font-label-code text-[11px] uppercase text-outline">{{ f.label }}</span>
                    <p class="font-tabular-data text-body-sm text-on-surface font-medium truncate mt-0.5">{{ f.value }}</p>
                  </div>
                }
              </div>
              @if (c.footerNote) {
                <div class="text-body-sm text-on-surface-variant flex items-center gap-1"><span class="material-symbols-outlined text-[16px] text-secondary">local_shipping</span> {{ c.footerNote }}</div>
              }
            </div>
          }
        </div>
        <div class="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm self-start">
          <h3 class="font-title-md text-title-md font-bold text-on-surface">Dispatch Routing Rules</h3>
          <div class="flex flex-col gap-space-sm mt-space-md">
            @for (r of d.dispatchRules; track r.id) {
              <div class="p-space-sm rounded-lg bg-surface-container-low">
                <div class="flex items-center justify-between gap-space-xs">
                  <span class="font-body-md font-semibold text-on-surface">{{ r.title }}</span>
                  <span class="font-label-code text-[10px] px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">{{ r.tag }}</span>
                </div>
                <p class="font-body-sm text-body-sm text-on-surface-variant mt-1">{{ r.description }}</p>
              </div>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class ShippingPanelComponent {
  readonly data = input<ShippingSettings | undefined>();
  readonly draft = input<SettingsPatch>({});
  readonly patch = output<SettingsPatch>();
  private readonly carriers = computed(() => this.draft().carriers ?? {});
  protected on(id: string, current: boolean): boolean {
    return this.carriers()[id]?.enabled ?? current;
  }
  protected setCarrier(id: string, enabled: boolean): void {
    this.patch.emit({ carriers: { [id]: { enabled } } });
  }
}
