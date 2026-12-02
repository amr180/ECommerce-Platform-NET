import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AccountApi } from '@core/api/store/account.api';
import { AuthService } from '@core/auth/auth.service';
import { errorMessage } from '@core/http/api.interceptors';
import { LoyaltyPerk } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { ToastService } from '@shared/services/toast.service';
import { ErrorStateComponent, SkeletonComponent } from '@shared/ui';

@Component({
  selector: 'app-account-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MoneyPipe, NumberFormatPipe, ErrorStateComponent, SkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-7xl mx-auto px-gutter py-space-lg flex flex-col gap-space-lg">
      @if (profile.error(); as err) {
        <app-error-state [error]="err" (retry)="profile.reload()" />
      } @else if (profile.value(); as p) {
        <div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-wrap items-center justify-between gap-space-md">
          <div class="flex items-center gap-space-md min-w-0">
            <div class="w-14 h-14 rounded-full bg-primary text-on-primary flex items-center justify-center font-headline-md font-bold shrink-0">{{ p.initials }}</div>
            <div class="min-w-0">
              <div class="flex items-center gap-space-xs flex-wrap">
                <h1 class="font-headline-md text-headline-md font-bold text-primary truncate">{{ p.name }}</h1>
                <span class="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-code text-[11px] font-bold">{{ p.tierLabel }}</span>
              </div>
              <div class="font-body-sm text-on-surface-variant">{{ p.email }} • {{ p.customerCode }}</div>
            </div>
          </div>
          <div class="flex items-center gap-space-lg">
            <div><div class="font-label-code text-label-code text-on-surface-variant uppercase">Lifetime savings</div><div class="font-tabular-data text-headline-md font-bold text-secondary">{{ p.lifetimeSavings.amount | money }}</div></div>
            <div><div class="font-label-code text-label-code text-on-surface-variant uppercase">Orders</div><div class="font-tabular-data text-headline-md font-bold text-primary">{{ p.totalOrders | num }}</div></div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          <div class="lg:col-span-8 flex flex-col gap-space-md min-w-0">
            <nav class="flex gap-space-xs overflow-x-auto pb-1" aria-label="Account sections">
              @for (t of tabs; track t.path) {
                <a [routerLink]="t.path" routerLinkActive #rla="routerLinkActive" class="px-space-md py-space-xs rounded-xl font-title-md text-body-md whitespace-nowrap shadow-sm flex items-center gap-space-xs" [class]="rla.isActive ? 'bg-primary text-on-primary' : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface'">
                  <span class="material-symbols-outlined text-[18px]">{{ t.icon }}</span> {{ t.label }}
                </a>
              }
            </nav>
            <router-outlet />
          </div>

          <aside class="lg:col-span-4 flex flex-col gap-space-md lg:sticky lg:top-36">
            <div class="rounded-xl bg-primary text-on-primary p-space-lg flex flex-col gap-space-sm">
              <div class="flex items-center justify-between"><span class="font-label-code text-label-code text-secondary-fixed font-bold uppercase">Rewards</span><span class="font-label-code text-[11px] text-primary-fixed-dim">{{ p.club.statusLabel }}</span></div>
              <div class="flex items-baseline gap-space-xs"><span class="font-tabular-data text-display-lg font-bold">{{ p.loyalty.points | num }}</span><span class="font-body-sm text-primary-fixed-dim">pts = {{ p.loyalty.creditValue | money }} credit</span></div>
              <div class="w-full h-1.5 rounded-full bg-primary-container overflow-hidden"><div class="h-full rounded-full bg-secondary-fixed" [style.width.%]="p.club.progressPercent"></div></div>
              <div class="font-body-sm text-primary-fixed-dim">{{ p.club.remainingLabel }}</div>
              <div class="flex flex-col gap-space-xs mt-space-xs">
                @for (perk of p.loyalty.perks; track perk.id) {
                  <button type="button" class="flex items-center justify-between gap-space-xs rounded-lg bg-primary-container/60 px-space-sm py-space-xs text-left hover:bg-primary-container disabled:opacity-40" [disabled]="!perk.affordable" (click)="redeem(perk)">
                    <span class="flex items-center gap-space-xs font-body-md"><span class="material-symbols-outlined text-[18px] text-secondary-fixed">{{ perk.icon }}</span> {{ perk.label }}</span>
                    <span class="font-tabular-data text-body-sm text-secondary-fixed">{{ perk.costPoints | num }} pts</span>
                  </button>
                }
              </div>
            </div>

            @if (p.warranties.length) {
              <div class="rounded-xl bg-surface-container-lowest shadow-sm p-space-md flex flex-col gap-space-xs">
                <div class="flex items-center justify-between"><h3 class="font-title-md text-body-md font-bold text-primary">Care subscriptions</h3><a routerLink="warranties" class="font-label-code text-label-code text-secondary font-semibold hover:underline">Manage</a></div>
                @for (w of p.warranties; track w.id) {
                  <div class="flex items-center justify-between gap-space-xs"><div class="min-w-0"><div class="font-body-md text-on-surface truncate">{{ w.productName }}</div><div class="font-label-code text-[11px] text-outline">{{ w.serialNumber }}</div></div><span class="font-label-code text-[11px] font-semibold" [class]="w.active ? 'text-secondary' : 'text-outline'">{{ w.statusLabel }}</span></div>
                }
              </div>
            }

            <div class="rounded-xl bg-surface-container-lowest shadow-sm p-space-md flex flex-col gap-space-sm">
              <h3 class="font-title-md text-body-md font-bold text-primary">Quick preferences</h3>
              @if (p.defaultAddress; as a) { <div class="flex items-start gap-space-xs font-body-sm text-on-surface"><span class="material-symbols-outlined text-[18px] text-secondary">home</span> <span>{{ a.line1 }}, {{ a.city }}, {{ a.state }} {{ a.postalCode }}</span></div> }
              @if (p.defaultCard; as c) { <div class="flex items-center gap-space-xs font-body-sm text-on-surface"><span class="material-symbols-outlined text-[18px] text-secondary">credit_card</span> {{ c.brand }} •••• {{ c.last4 }}</div> }
              <div class="flex gap-space-xs"><a routerLink="addresses" class="h-8 px-space-sm rounded-lg bg-surface-container-low font-body-sm font-medium flex items-center hover:bg-surface-container">Edit</a><button type="button" class="h-8 px-space-sm rounded-lg bg-surface-container-low font-body-sm font-medium hover:bg-surface-container" (click)="auth.logout()">Sign out</button></div>
            </div>
          </aside>
        </div>
      } @else {
        <app-skeleton height="8rem" /><app-skeleton height="24rem" />
      }
    </div>
  `,
})
export class AccountShellComponent {
  private readonly api = inject(AccountApi);
  private readonly toast = inject(ToastService);
  protected readonly auth = inject(AuthService);
  protected readonly profile = rxResource({ stream: () => this.api.profile() });
  protected readonly tabs = [
    { path: 'orders', label: 'Orders', icon: 'receipt_long' },
    { path: 'wishlist', label: 'Wishlist', icon: 'favorite' },
    { path: 'addresses', label: 'Addresses', icon: 'home_pin' },
    { path: 'payments', label: 'Payments', icon: 'credit_card' },
    { path: 'warranties', label: 'Warranties', icon: 'verified_user' },
  ];

  protected redeem(perk: LoyaltyPerk): void {
    this.api.redeemPerk(perk.id).subscribe({
      next: () => { this.toast.success('Reward redeemed', perk.label); this.profile.reload(); },
      error: (e) => this.toast.error('Could not redeem', errorMessage(e)),
    });
  }
}
