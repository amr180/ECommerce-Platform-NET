import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { ProductDetail } from '@core/models';
import { ImgFallbackDirective } from '@shared/directives/img-fallback.directive';

@Component({
  selector: 'app-product-gallery',
  imports: [ImgFallbackDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @let p = product();
    <div class="lg:col-span-7 flex flex-col gap-space-md lg:sticky lg:top-[144px] self-start">
      <div class="relative w-full aspect-square bg-surface-container-lowest rounded-1rem shadow-md overflow-hidden flex items-center justify-center group">
        <div class="absolute top-4 left-4 z-10 flex flex-col gap-2">
          @for (b of p.badges; track b.label) {
            <span class="px-space-sm py-1 rounded-full font-label-code text-label-code shadow-sm flex items-center gap-1" [class]="b.tone === 'primary' ? 'bg-primary text-on-primary' : 'bg-secondary-container text-on-secondary-container font-semibold'">
              <span class="material-symbols-outlined text-[14px]" [class.text-secondary-fixed]="b.tone === 'primary'">{{ b.icon }}</span> {{ b.label }}
            </span>
          }
        </div>
        <div class="absolute top-4 right-4 z-10 flex flex-col gap-2">
          <button type="button" aria-label="Save to wishlist" class="w-9 h-9 rounded-full bg-surface/90 backdrop-blur hover:bg-surface-container-lowest text-on-surface flex items-center justify-center shadow-sm transition-transform duration-300 active:scale-90" (click)="wishlistToggle.emit()">
            <span class="material-symbols-outlined text-[20px]" [class.filled]="wished()" [class.text-error]="wished()">{{ wished() ? 'favorite' : 'favorite_border' }}</span>
          </button>
        </div>

        <!-- slow, gentle zoom on hover (wrapper), crossfade between images (each img) -->
        <div class="relative w-full h-full transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:transform-none">
          @if (p.gallery.length) {
            @for (g of p.gallery; track g.url; let i = $index) {
              <img
                [appImg]="g.url"
                [alt]="i === index() ? p.name : ''"
                [attr.aria-hidden]="i !== index()"
                class="absolute inset-0 w-full h-full object-contain p-6 transition-[opacity,transform] duration-[700ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none"
                [class]="i === index() ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97] pointer-events-none'"
              />
            }
          } @else {
            <img [appImg]="p.imageUrl" [alt]="p.name" class="absolute inset-0 w-full h-full object-contain p-6" />
          }
        </div>
      </div>

      @if (p.gallery.length > 1) {
        <div class="grid grid-cols-4 gap-space-sm">
          @for (g of p.gallery; track g.url; let i = $index) {
            <button
              type="button"
              class="rounded-1rem overflow-hidden bg-surface-container-lowest p-2 shadow-sm transition-[opacity,box-shadow,transform] duration-500 ease-[cubic-bezier(.22,1,.36,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary flex flex-col items-center gap-1 motion-reduce:transition-none"
              [class]="i === index() ? 'ring-2 ring-primary opacity-100' : 'opacity-70 hover:opacity-100'"
              [attr.aria-current]="i === index()"
              (click)="index.set(i)"
            >
              <div class="w-full aspect-square rounded-lg overflow-hidden bg-surface-container-low flex items-center justify-center">
                <img [appImg]="g.url" [alt]="g.label" class="w-full h-full object-cover" />
              </div>
              <span class="font-label-code text-body-sm font-medium truncate transition-colors duration-300" [class]="i === index() ? 'text-on-surface' : 'text-on-surface-variant'">{{ g.label }}</span>
            </button>
          }
        </div>
      }

      @if (p.socialProof; as sp) {
        <div class="flex items-center gap-space-sm p-space-sm rounded-1rem bg-surface-container-lowest shadow-sm">
          <div class="flex -space-x-2">
            @for (i of sp.initials; track $index) {
              <span class="w-8 h-8 rounded-full bg-surface-container-high ring-2 ring-surface-container-lowest flex items-center justify-center font-label-code text-[11px] font-semibold text-on-surface">{{ i }}</span>
            }
          </div>
          <div class="flex-1 min-w-0">
            <div class="font-title-md text-body-md text-primary font-semibold">{{ sp.headline }}</div>
            <div class="font-body-sm text-body-sm text-on-surface-variant">{{ sp.subline }}</div>
          </div>
          <button type="button" class="font-label-code text-label-code text-secondary font-semibold flex items-center gap-1 hover:underline" (click)="reviews.emit()">
            Read Verified Reviews <span class="material-symbols-outlined text-[16px]">arrow_downward</span>
          </button>
        </div>
      }
    </div>
  `,
})
export class ProductGalleryComponent {
  readonly product = input.required<ProductDetail>();
  readonly wished = input(false);
  readonly wishlistToggle = output<void>();
  readonly reviews = output<void>();
  protected readonly index = signal(0);
  protected readonly current = computed(() => this.product().gallery[this.index()]);
}
