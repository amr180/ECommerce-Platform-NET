import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cart, CartItem } from '@core/models';
import { ImgFallbackDirective } from '@shared/directives/img-fallback.directive';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { EmptyStateComponent } from '@shared/ui';

@Component({
  selector: 'app-cart-items',
  imports: [RouterLink, ImgFallbackDirective, MoneyPipe, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <div class="bg-surface-container-lowest rounded-2xl shadow-sm overflow-hidden">
      <div class="px-space-md py-space-sm bg-surface-container-low flex flex-wrap items-center justify-between gap-space-xs">
        <div class="flex items-center gap-space-xs">
          <span class="material-symbols-outlined text-primary text-[22px]">shopping_bag</span>
          <h2 class="font-title-md text-title-md font-bold text-primary">Order Bag</h2>
          <span class="px-2 py-0.5 rounded-full bg-surface-container-high font-label-code text-[11px] text-on-surface-variant">{{ cart().itemCount }} {{ cart().itemCount === 1 ? 'Unit' : 'Units' }}</span>
        </div>
        @if (cart().stockNote; as n) {
          <span class="flex items-center gap-1 font-body-sm text-body-sm" [class]="n.tone === 'good' ? 'text-secondary' : 'text-amber-600'">
            <span class="material-symbols-outlined text-[16px]">{{ n.tone === 'good' ? 'check_circle' : 'warning' }}</span> {{ n.text }}
          </span>
        }
      </div>

      @for (item of cart().items; track item.id) {
        <div class="p-space-md flex flex-col sm:flex-row sm:items-center gap-space-md border-b border-surface-container last:border-0">
          <a [routerLink]="['/products', item.slug]" class="relative w-24 h-24 rounded-lg overflow-hidden bg-surface-container-low shrink-0">
            <img [appImg]="item.imageUrl" [alt]="item.name" class="w-full h-full object-cover" />
            @if (item.tag) {
              <span class="absolute top-1 left-1 bg-primary text-secondary-fixed font-label-code text-[10px] font-bold px-1.5 py-0.5 rounded">{{ item.tag }}</span>
            }
          </a>
          <div class="flex-1 min-w-0">
            <a [routerLink]="['/products', item.slug]" class="font-title-md text-title-md font-bold text-primary hover:underline">{{ item.name }}</a>
            @if (item.variantLabel) {
              <div class="font-body-sm text-body-sm text-on-surface-variant">{{ item.variantLabel }}</div>
            }
            <div class="font-label-code text-label-code mt-1 flex items-center gap-1" [class]="item.availabilityTone === 'good' ? 'text-secondary' : 'text-amber-600'">
              <span class="w-1.5 h-1.5 rounded-full bg-current"></span> {{ item.availabilityNote }}
            </div>
          </div>
          <div class="flex items-center justify-between sm:justify-end gap-space-md">
            <div class="flex items-center rounded-lg bg-surface-container-low">
              <button type="button" class="w-8 h-8 flex items-center justify-center hover:bg-surface-container disabled:opacity-40 rounded-l-lg" [disabled]="item.quantity <= 1 || busy()" (click)="quantity.emit({ item, quantity: item.quantity - 1 })" aria-label="Decrease quantity">
                <span class="material-symbols-outlined text-[18px]">remove</span>
              </button>
              <span class="w-8 text-center font-tabular-data text-body-md font-semibold">{{ item.quantity }}</span>
              <button type="button" class="w-8 h-8 flex items-center justify-center hover:bg-surface-container disabled:opacity-40 rounded-r-lg" [disabled]="item.quantity >= item.maxQuantity || busy()" (click)="quantity.emit({ item, quantity: item.quantity + 1 })" aria-label="Increase quantity">
                <span class="material-symbols-outlined text-[18px]">add</span>
              </button>
            </div>
            <div class="text-right min-w-20">
              <div class="font-tabular-data text-headline-md font-bold text-primary">{{ item.lineTotal | money }}</div>
              @if (item.compareAtUnitPrice) {
                <div class="font-tabular-data text-body-sm line-through text-outline">{{ item.compareAtUnitPrice * item.quantity | money }}</div>
              }
            </div>
            <button type="button" class="text-outline hover:text-error p-1" (click)="remove.emit(item)" aria-label="Remove item"><span class="material-symbols-outlined text-[22px]">delete_outline</span></button>
          </div>
        </div>
      } @empty {
        <app-empty-state icon="shopping_bag" title="Your bag is empty" hint="Browse the catalog and add something you like.">
          <a routerLink="/" class="mt-space-sm h-10 px-space-md inline-flex items-center rounded-lg bg-primary text-on-primary font-body-md font-medium">Continue shopping</a>
        </app-empty-state>
      }

      @if (cart().suggestion; as s) {
        <div class="m-space-md p-space-sm rounded-xl bg-surface-container-low flex flex-wrap items-center gap-space-sm">
          <div class="w-12 h-12 rounded-lg bg-surface-container-lowest flex items-center justify-center overflow-hidden shrink-0">
            @if (s.imageUrl) { <img [appImg]="s.imageUrl" [alt]="s.name" class="w-full h-full object-cover" /> } @else { <span class="material-symbols-outlined text-secondary">{{ s.icon ?? 'cable' }}</span> }
          </div>
          <div class="flex-1 min-w-[12rem]">
            <div class="flex items-center gap-space-xs"><span class="font-title-md text-body-md font-bold text-primary">{{ s.name }}</span><span class="px-1.5 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed font-label-code text-[10px] font-bold">{{ s.badge }}</span></div>
            <div class="font-body-sm text-body-sm text-on-surface-variant">{{ s.description }}</div>
          </div>
          <button type="button" class="h-9 px-space-md rounded-lg bg-surface-container-lowest text-primary font-body-md font-medium hover:bg-surface-container-high flex items-center gap-1" (click)="addSuggestion.emit(s.productId)">
            <span class="material-symbols-outlined text-[18px]">add</span> Add for {{ s.price | money }}
          </button>
        </div>
      }
    </div>
  `,
})
export class CartItemsComponent {
  readonly cart = input.required<Cart>();
  readonly busy = input(false);
  readonly quantity = output<{ item: CartItem; quantity: number }>();
  readonly remove = output<CartItem>();
  readonly addSuggestion = output<string>();
}
