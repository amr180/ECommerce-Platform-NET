import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { AccountApi } from '@core/api/store/account.api';
import { errorMessage } from '@core/http/api.interceptors';
import { DialogService } from '@shared/services/dialog.service';
import { ToastService } from '@shared/services/toast.service';
import { EmptyStateComponent, ErrorStateComponent, SkeletonComponent } from '@shared/ui';

@Component({
  selector: 'app-warranties-tab',
  imports: [EmptyStateComponent, ErrorStateComponent, SkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-space-md">
      <div class="flex justify-between items-center"><h2 class="font-title-md text-title-md font-bold text-primary">Warranty &amp; care</h2><button type="button" class="h-9 px-space-md rounded-lg bg-primary text-on-primary font-body-md font-medium hover:bg-primary-container" (click)="register()">Register serial number</button></div>
      @if (items.error(); as err) { <app-error-state [error]="err" (retry)="items.reload()" /> }
      @else if (items.value(); as list) {
        @for (w of list; track w.id) {
          <div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex items-center justify-between gap-space-sm">
            <div class="flex items-center gap-space-sm"><span class="material-symbols-outlined text-[26px] text-secondary">verified_user</span><div><div class="font-title-md text-body-md font-bold text-primary">{{ w.productName }}</div><div class="font-label-code text-[11px] text-outline">S/N {{ w.serialNumber }}</div></div></div>
            <span class="font-label-code text-label-code font-semibold" [class]="w.active ? 'text-secondary' : 'text-outline'">{{ w.statusLabel }}</span>
          </div>
        } @empty { <app-empty-state icon="verified_user" title="No registered products" hint="Register a serial number to activate your coverage." /> }
      } @else { <app-skeleton height="8rem" /> }
    </div>
  `,
})
export class WarrantiesTabComponent {
  private readonly api = inject(AccountApi);
  private readonly dialogs = inject(DialogService);
  private readonly toast = inject(ToastService);
  protected readonly items = rxResource({ stream: () => this.api.warranties() });

  protected async register(): Promise<void> {
    const v = await this.dialogs.form({ title: 'Register a product', fields: [{ key: 'serialNumber', label: 'Serial number', required: true }], confirmLabel: 'Register' });
    if (!v) return;
    this.api.registerWarranty({ serialNumber: v['serialNumber'] as string }).subscribe({ next: () => { this.toast.success('Product registered'); this.items.reload(); }, error: (e) => this.toast.error('Could not register', errorMessage(e)) });
  }
}
