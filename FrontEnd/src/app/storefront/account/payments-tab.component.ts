import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AccountApi } from '@core/api/store/account.api';
import { errorMessage } from '@core/http/api.interceptors';
import { PaymentCard } from '@core/models';
import { DialogService } from '@shared/services/dialog.service';
import { ToastService } from '@shared/services/toast.service';
import { EmptyStateComponent, ErrorStateComponent, SkeletonComponent } from '@shared/ui';

@Component({
  selector: 'app-payments-tab',
  imports: [RouterLink, EmptyStateComponent, ErrorStateComponent, SkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-space-md">
      <div class="flex items-center justify-between gap-space-sm flex-wrap"><h2 class="font-title-md text-title-md font-bold text-primary">Payment methods</h2><span class="font-body-sm text-on-surface-variant">New cards are saved securely at checkout (tick “Save this card”).</span></div>
      @if (cards.error(); as err) { <app-error-state [error]="err" (retry)="cards.reload()" /> }
      @else if (cards.value(); as list) {
        @for (c of list; track c.id) {
          <div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex items-center justify-between gap-space-sm flex-wrap">
            <div class="flex items-center gap-space-sm"><span class="material-symbols-outlined text-[28px] text-primary">credit_card</span><div><div class="font-title-md text-body-md font-bold text-primary">{{ c.brand }} •••• {{ c.last4 }}</div><div class="font-body-sm text-on-surface-variant">Expires {{ c.expiry }}</div></div>@if (c.isDefault) { <span class="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-code text-[10px] font-bold">Default</span> }</div>
            <div class="flex gap-space-xs">@if (!c.isDefault) { <button type="button" class="font-label-code text-label-code text-primary font-semibold hover:underline" (click)="makeDefault(c)">Make default</button> }<button type="button" class="font-label-code text-label-code text-error font-semibold hover:underline" (click)="remove(c)">Remove</button></div>
          </div>
        } @empty { <app-empty-state icon="credit_card" title="No saved cards"><a routerLink="/cart" class="font-body-md text-primary font-semibold hover:underline">Go to checkout</a></app-empty-state> }
      } @else { <app-skeleton height="8rem" /> }
    </div>
  `,
})
export class PaymentsTabComponent {
  private readonly api = inject(AccountApi);
  private readonly dialogs = inject(DialogService);
  private readonly toast = inject(ToastService);
  protected readonly cards = rxResource({ stream: () => this.api.paymentMethods() });

  protected makeDefault(c: PaymentCard): void {
    this.api.makeDefaultPaymentMethod(c.id).subscribe({ next: () => this.cards.reload(), error: (e) => this.toast.error('Could not update', errorMessage(e)) });
  }
  protected async remove(c: PaymentCard): Promise<void> {
    if (!(await this.dialogs.confirm({ title: `Remove ${c.brand} •••• ${c.last4}?`, confirmLabel: 'Remove', danger: true }))) return;
    this.api.deletePaymentMethod(c.id).subscribe({ next: () => this.cards.reload(), error: (e) => this.toast.error('Could not remove', errorMessage(e)) });
  }
}
