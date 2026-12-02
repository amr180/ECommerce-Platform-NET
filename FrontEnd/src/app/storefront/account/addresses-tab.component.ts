import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { AccountApi } from '@core/api/store/account.api';
import { StoreConfigService } from '@core/config/store-config.service';
import { errorMessage } from '@core/http/api.interceptors';
import { Address } from '@core/models';
import { DialogService } from '@shared/services/dialog.service';
import { ToastService } from '@shared/services/toast.service';
import { EmptyStateComponent, ErrorStateComponent, SkeletonComponent } from '@shared/ui';

@Component({
  selector: 'app-addresses-tab',
  imports: [EmptyStateComponent, ErrorStateComponent, SkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-space-md">
      <div class="flex justify-between items-center"><h2 class="font-title-md text-title-md font-bold text-primary">Saved addresses</h2><button type="button" class="h-9 px-space-md rounded-lg bg-primary text-on-primary font-body-md font-medium hover:bg-primary-container" (click)="edit()">+ Add address</button></div>
      @if (addresses.error(); as err) { <app-error-state [error]="err" (retry)="addresses.reload()" /> }
      @else if (addresses.value(); as list) {
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
          @for (a of list; track a.id) {
            <div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col gap-1">
              <div class="flex items-center justify-between"><span class="font-title-md text-body-md font-bold text-primary">{{ a.label ?? 'Address' }}</span>@if (a.isDefault) { <span class="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-code text-[10px] font-bold">Default</span> }</div>
              <div class="font-body-md text-on-surface">{{ a.firstName }} {{ a.lastName }}</div>
              <div class="font-body-sm text-on-surface-variant">{{ a.line1 }}{{ a.line2 ? ', ' + a.line2 : '' }}<br />{{ a.city }}, {{ a.state }} {{ a.postalCode }}</div>
              <div class="flex gap-space-xs mt-space-xs"><button type="button" class="font-label-code text-label-code text-primary font-semibold hover:underline" (click)="edit(a)">Edit</button><button type="button" class="font-label-code text-label-code text-error font-semibold hover:underline" (click)="remove(a)">Delete</button></div>
            </div>
          } @empty { <app-empty-state class="sm:col-span-2" icon="home_pin" title="No saved addresses" /> }
        </div>
      } @else { <app-skeleton height="10rem" /> }
    </div>
  `,
})
export class AddressesTabComponent {
  private readonly api = inject(AccountApi);
  private readonly dialogs = inject(DialogService);
  private readonly toast = inject(ToastService);
  private readonly config = inject(StoreConfigService);
  protected readonly addresses = rxResource({ stream: () => this.api.addresses() });

  protected async edit(a?: Address): Promise<void> {
    const v = await this.dialogs.form({
      title: a ? 'Edit address' : 'New address',
      fields: [
        { key: 'label', label: 'Label (Home, Office…)', value: a?.label ?? '' },
        { key: 'firstName', label: 'First name', value: a?.firstName ?? '', required: true },
        { key: 'lastName', label: 'Last name', value: a?.lastName ?? '', required: true },
        { key: 'line1', label: 'Street address', value: a?.line1 ?? '', required: true },
        { key: 'city', label: 'City', value: a?.city ?? '', required: true },
        { key: 'state', label: 'State', value: a?.state ?? '', required: true },
        { key: 'postalCode', label: 'ZIP / postal code', value: a?.postalCode ?? '', required: true },
        { key: 'isDefault', label: 'Make this my default address', type: 'checkbox', value: a?.isDefault ?? false },
      ],
      confirmLabel: 'Save address',
    });
    if (!v) return;
    const address = { ...a, ...v, countryCode: a?.countryCode ?? this.config.config()?.defaultCountryCode ?? 'US' } as Address;
    this.api.saveAddress(address).subscribe({ next: () => { this.toast.success('Address saved'); this.addresses.reload(); }, error: (e) => this.toast.error('Could not save', errorMessage(e)) });
  }
  protected async remove(a: Address): Promise<void> {
    if (!a.id || !(await this.dialogs.confirm({ title: 'Delete this address?', confirmLabel: 'Delete', danger: true }))) return;
    this.api.deleteAddress(a.id).subscribe({ next: () => this.addresses.reload(), error: (e) => this.toast.error('Could not delete', errorMessage(e)) });
  }
}
