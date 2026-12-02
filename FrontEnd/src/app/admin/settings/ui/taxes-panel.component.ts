import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { SettingsPatch, TaxSettings } from '@core/models';
import { ToggleComponent } from '@shared/ui';

@Component({
  selector: 'app-taxes-panel',
  imports: [ToggleComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @if (data(); as d) {
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-space-lg">
        <div class="lg:col-span-2 bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
          <div class="px-space-lg py-space-md flex items-center justify-between gap-space-sm flex-wrap">
            <div>
              <h3 class="font-title-md text-title-md font-bold text-on-surface">Nexus &amp; Tax Jurisdiction Registration</h3>
              <p class="font-body-sm text-body-sm text-on-surface-variant">Real-time dynamic rate computation per destination.</p>
            </div>
            <button type="button" class="px-space-md py-space-xs bg-primary text-on-primary hover:bg-primary-container font-body-md font-medium rounded-lg" (click)="addNexus.emit()">+ Add Jurisdiction</button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse min-w-[560px]">
              <thead>
                <tr class="bg-surface-container-low/60 text-on-surface-variant font-label-code text-[11px] uppercase tracking-wider">
                  <th class="py-2 px-space-lg font-semibold">Jurisdiction</th><th class="py-2 px-space-sm font-semibold">Status</th><th class="py-2 px-space-sm font-semibold">Rate</th><th class="py-2 px-space-lg font-semibold">Filing</th>
                </tr>
              </thead>
              <tbody class="font-body-md divide-y divide-surface-container">
                @for (n of d.nexus; track n.id) {
                  <tr class="hover:bg-surface-container-low/40 transition-colors">
                    <td class="py-2.5 px-space-lg font-semibold text-on-surface">{{ n.jurisdiction }}</td>
                    <td class="py-2.5 px-space-sm"><span class="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-code text-[10px] font-semibold">{{ n.status }}</span></td>
                    <td class="py-2.5 px-space-sm font-tabular-data">{{ n.rate }}</td>
                    <td class="py-2.5 px-space-lg text-on-surface-variant">{{ n.filing }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
        <div class="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm self-start flex flex-col gap-space-md">
          <h3 class="font-title-md text-title-md font-bold text-on-surface">Merchant Tax Profile</h3>
          <label class="flex flex-col gap-space-xs font-label-code text-label-code text-on-surface-variant">
            Registered company name
            <input type="text" class="h-9 rounded border border-outline-variant px-space-sm font-body-md text-on-surface focus:outline-none focus:ring-1 focus:ring-primary" [value]="profile().companyName" (input)="patch.emit({ taxProfile: { companyName: $any($event.target).value } })" />
          </label>
          <label class="flex flex-col gap-space-xs font-label-code text-label-code text-on-surface-variant">
            Tax ID / VAT number
            <input type="text" class="h-9 rounded border border-outline-variant px-space-sm font-tabular-data text-on-surface focus:outline-none focus:ring-1 focus:ring-primary" [value]="profile().taxId" (input)="patch.emit({ taxProfile: { taxId: $any($event.target).value } })" />
          </label>
          <div class="flex items-center justify-between gap-space-sm">
            <span class="font-body-md text-on-surface">Auto-generate PDF invoices</span>
            <app-toggle [checked]="profile().autoInvoicing" label="Auto invoicing" (changed)="patch.emit({ taxProfile: { autoInvoicing: $event } })" />
          </div>
        </div>
      </div>
    }
  `,
})
export class TaxesPanelComponent {
  readonly data = input<TaxSettings | undefined>();
  readonly draft = input<SettingsPatch>({});
  readonly patch = output<SettingsPatch>();
  readonly addNexus = output<void>();
  protected readonly profile = computed(() => ({ ...this.data()!.profile, ...(this.draft().taxProfile ?? {}) }));
}
