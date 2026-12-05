import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { ProductDetail } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { CountdownComponent, StarsComponent } from '@shared/ui';

export interface BuyRequest {
  variantId?: string;
  withBundle: boolean;
  checkout: boolean;
}

const WALLET_LABELS: Record<string, string> = { apple_pay: 'Apple Pay', google_pay: 'Google Pay', shop_pay: 'Shop Pay', paypal: 'PayPal' };

@Component({
  selector: 'app-product-buy-box',
  imports: [MoneyPipe, NumberFormatPipe, StarsComponent, CountdownComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @let p = product();
    <div class="lg:col-span-5 flex flex-col gap-space-md">
      <div class="flex flex-col gap-space-xs">
        @if (p.badge) {
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-code text-label-code font-bold flex items-center gap-1">
              <span class="material-symbols-outlined text-[13px]">star</span> {{ p.badge }}
            </span>
          </div>
        }
        <h1 class="font-headline-lg text-headline-lg text-primary tracking-tight font-bold mt-1">{{ p.name }}</h1>
        <p class="font-body-md text-body-md text-on-surface-variant">{{ p.tagline }}</p>
        <div class="flex items-center gap-space-sm pt-1 flex-wrap">
          <app-stars class="text-amber-500" [value]="p.rating" [size]="18" />
          <span class="font-tabular-data text-body-md font-bold text-on-surface">{{ p.rating | num: { decimals: 1 } }}</span>
          <span class="text-on-surface-variant text-body-sm">({{ p.reviewCount | num }} verified buyers)</span>
          @if (p.recommendPercent) {
            <span class="text-outline-variant">•</span>
            <span class="font-label-code text-label-code text-secondary font-semibold">{{ p.recommendPercent }}% Recommend</span>
          }
        </div>
      </div>

      <div class="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-sm">
        <div class="flex items-baseline justify-between flex-wrap gap-space-xs">
          <div class="flex items-baseline gap-space-sm flex-wrap">
            <span class="font-display-lg text-display-lg font-bold text-primary font-tabular-data">{{ unitPrice() | money }}</span>
            @if (p.compareAtPrice) {
              <span class="font-title-md text-title-md line-through text-on-surface-variant font-tabular-data">{{ p.compareAtPrice | money }}</span>
              <span class="px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label-code text-label-code font-bold">
                Save {{ p.compareAtPrice - p.price | money }} ({{ ((p.compareAtPrice - p.price) / p.compareAtPrice) * 100 | num }}% Off)
              </span>
            }
          </div>
          <span class="font-label-code text-label-code font-bold uppercase tracking-wider" [class]="p.inStock ? 'text-secondary' : 'text-error'">{{ p.inStock ? 'In Stock' : 'Out of stock' }}</span>
        </div>
        @if (p.demandNotice; as d) {
          <div class="p-space-sm rounded-xl bg-surface-container-high flex items-start gap-space-xs text-on-surface">
            <span class="material-symbols-outlined text-error text-[20px] animate-pulse">crisis_alert</span>
            <div class="flex flex-col text-body-sm">
              <span class="font-bold text-primary">{{ d.title }}</span>
              @if (d.dispatchCutoffAt) {
                <span class="text-on-surface-variant">Order within <span class="font-tabular-data font-bold text-primary"><app-countdown [until]="d.dispatchCutoffAt" /></span> for guaranteed same-day dispatch.</span>
              }
            </div>
          </div>
        }
        @if (p.viewersNow) {
          <div class="flex items-center gap-1 text-body-sm text-on-surface-variant"><span class="w-2 h-2 rounded-full bg-secondary animate-pulse"></span> {{ p.viewersNow | num }} people viewing right now</div>
        }
      </div>

      @if (p.variants.length) {
        <div class="flex flex-col gap-space-xs">
          <div class="flex items-center justify-between text-body-sm">
            <span class="font-title-md text-primary font-semibold">Variant: <span class="font-normal text-on-surface-variant">{{ selectedVariant()?.name }}</span></span>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-space-sm">
            @for (v of p.variants; track v.id) {
              <button
                type="button"
                class="relative p-space-sm rounded-2xl bg-surface-container-lowest shadow-sm flex items-center gap-space-xs text-left transition-all disabled:opacity-40"
                [class]="v.id === selectedVariant()?.id ? 'ring-2 ring-primary' : 'opacity-80 hover:opacity-100'"
                [disabled]="v.stockQty <= 0"
                (click)="variantId.set(v.id)"
              >
                <div class="w-6 h-6 rounded-full shadow-inner flex items-center justify-center text-white" [style.background-color]="v.colorHex ?? '#c5c6cd'">
                  @if (v.id === selectedVariant()?.id) { <span class="material-symbols-outlined text-[14px]">check</span> }
                </div>
                <div class="flex flex-col leading-tight overflow-hidden">
                  <span class="font-title-md text-body-md text-primary font-semibold truncate">{{ v.name }}</span>
                  <span class="font-label-code text-[10px] text-on-surface-variant">{{ v.stockLabel ?? v.stockQty + ' in stock' }}</span>
                </div>
              </button>
            }
          </div>
        </div>
      }

      @if (p.bundle; as b) {
        <div class="p-space-md rounded-xl bg-surface-container-low shadow-sm flex flex-col gap-space-sm">
          <div class="flex items-center justify-between">
            <span class="font-title-md text-primary font-bold flex items-center gap-1 text-body-md"><span class="material-symbols-outlined text-secondary text-[18px]">add_box</span> {{ b.title }}</span>
            <span class="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-code text-label-code font-bold">Save {{ b.savePercent }}%</span>
          </div>
          <label class="flex items-start gap-space-sm cursor-pointer p-space-xs rounded-xl hover:bg-surface-container-lowest/70 transition-colors">
            <input type="checkbox" class="mt-1 w-4 h-4 rounded text-primary focus:ring-primary" [checked]="withBundle()" (change)="withBundle.set($any($event.target).checked)" />
            <div class="flex flex-col">
              <div class="flex items-baseline gap-2 flex-wrap">
                <span class="font-title-md text-body-md text-primary font-medium">{{ b.description }}</span>
                <span class="font-tabular-data text-body-md font-bold text-secondary">+{{ b.extraPrice | money }}</span>
                <span class="line-through font-tabular-data text-body-sm text-on-surface-variant">{{ b.individualPrice | money }}</span>
              </div>
            </div>
          </label>
        </div>
      }

      <div class="flex flex-col gap-space-sm pt-1">
        <button
          type="button"
          class="w-full py-3.5 px-space-lg rounded-2xl bg-primary hover:bg-primary-container text-on-primary font-headline-md text-headline-md tracking-normal font-bold shadow-md hover:shadow-xl transition-all transform active:scale-[0.98] flex items-center justify-center gap-space-sm disabled:opacity-50"
          [disabled]="!p.inStock || busy()"
          (click)="buy(false)"
        >
          <span class="material-symbols-outlined text-[24px]">shopping_bag</span>
          <span>{{ p.inStock ? 'Add to Cart • ' + (total() | money) : 'Out of stock' }}</span>
        </button>
        @if (p.expressWallets.length) {
          <div class="flex flex-col gap-2">
            <div class="flex items-center gap-2">
              <div class="h-0.5 flex-1 bg-surface-container-high"></div>
              <span class="font-label-code text-label-code uppercase tracking-wider text-on-surface-variant">Instant 1-Click Express Checkout</span>
              <div class="h-0.5 flex-1 bg-surface-container-high"></div>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
              @for (w of p.expressWallets; track w) {
                <button type="button" class="h-10 rounded-xl bg-surface-container-lowest text-on-surface hover:bg-surface-container-low shadow-sm flex items-center justify-center transition-colors font-title-md text-[13px] font-semibold disabled:opacity-50" [disabled]="!p.inStock || busy()" (click)="buy(true)">{{ walletLabel(w) }}</button>
              }
            </div>
          </div>
        }
      </div>

      <div class="flex flex-col gap-space-xs pt-space-xs">
        @for (pol of p.policies; track pol.title) {
          <details class="group rounded-2xl bg-surface-container-lowest shadow-sm p-space-sm">
            <summary class="flex items-center justify-between cursor-pointer list-none text-primary font-title-md text-body-md font-semibold">
              <span class="flex items-center gap-space-xs"><span class="material-symbols-outlined text-secondary text-[20px]">{{ pol.icon }}</span> {{ pol.title }}</span>
              <span class="material-symbols-outlined text-[18px] transition-transform group-open:rotate-180">expand_more</span>
            </summary>
            <div class="mt-2 text-body-sm font-body-sm text-on-surface-variant pl-7">{{ pol.body }}</div>
          </details>
        }
      </div>
    </div>
  `,
})
export class ProductBuyBoxComponent {
  readonly product = input.required<ProductDetail>();
  readonly busy = input(false);
  readonly buyRequest = output<BuyRequest>();

  protected readonly variantId = signal<string | null>(null);
  protected readonly withBundle = signal(false);
  protected readonly selectedVariant = computed(() => {
    const vs = this.product().variants;
    return vs.find((v) => v.id === this.variantId()) ?? vs.find((v) => v.stockQty > 0) ?? vs[0];
  });
  protected readonly unitPrice = computed(() => this.product().price);
  protected readonly total = computed(() => this.product().price + (this.withBundle() ? (this.product().bundle?.extraPrice ?? 0) : 0));

  protected walletLabel(code: string): string {
    return WALLET_LABELS[code] ?? code;
  }
  protected buy(checkout: boolean): void {
    this.buyRequest.emit({ variantId: this.selectedVariant()?.id, withBundle: this.withBundle(), checkout });
  }
}
