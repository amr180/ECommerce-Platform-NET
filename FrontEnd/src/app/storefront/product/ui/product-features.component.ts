import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ProductDetail } from '@core/models';

@Component({
  selector: 'app-product-features',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @let f = product().featureSection;
    @if (f.items.length) {
      <section class="w-full bg-surface-container-low py-space-xl mt-space-xl">
        <div class="w-full max-w-[10rem] mx-auto px-gutter flex flex-col gap-space-lg">
          <div class="text-center max-w-2xl mx-auto">
            <span class="font-label-code text-label-code text-secondary font-bold uppercase tracking-wider">{{ f.eyebrow }}</span>
            <h2 class="font-headline-lg text-headline-lg font-bold text-primary tracking-tight mt-1">{{ f.title }}</h2>
            <p class="font-body-md text-body-md text-on-surface-variant mt-1">{{ f.intro }}</p>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
            @for (item of f.items; track item.title; let first = $first) {
              <div class="bg-surface-container-lowest rounded-1rem p-space-lg shadow-sm flex flex-col gap-space-sm" [class.lg:col-span-2]="first">
                <div class="w-10 h-10 rounded-lg bg-primary flex items-center justify-center"><span class="material-symbols-outlined text-secondary-fixed text-[22px]">{{ item.icon }}</span></div>
                <h3 class="font-title-md text-title-md font-bold text-primary">{{ item.title }}</h3>
                <p class="font-body-md text-body-md text-on-surface-variant">{{ item.description }}</p>
                @if (item.metrics?.length) {
                  <div class="grid grid-cols-2 gap-space-sm mt-auto">
                    @for (m of item.metrics; track m.label) {
                      <div class="rounded-lg bg-surface-container-low p-space-sm">
                        <div class="font-tabular-data text-headline-md font-bold text-primary">{{ m.value }}</div>
                        <div class="font-label-code text-label-code text-on-surface-variant">{{ m.label }}</div>
                      </div>
                    }
                  </div>
                }
                @if (item.footnote; as n) {
                  <div class="mt-auto inline-flex items-center gap-1 px-2 py-1 rounded-full bg-secondary-container/40 text-on-secondary-container font-label-code text-[11px] font-semibold self-start">
                    @if (n.icon) { <span class="material-symbols-outlined text-[0.8rem]">{{ n.icon }}</span> } {{ n.text }}
                  </div>
                }
              </div>
            }
          </div>
        </div>
      </section>
    }
  `,
})
export class ProductFeaturesComponent {
  readonly product = input.required<ProductDetail>();
}
