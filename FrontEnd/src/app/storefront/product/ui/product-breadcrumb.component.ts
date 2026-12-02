import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { ProductDetail } from './product.types';

@Component({
  selector: 'app-product-breadcrumb',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="w-full bg-surface-container-low px-gutter py-space-sm shadow-sm">
      <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-space-xs">
        <nav class="flex flex-wrap items-center gap-space-xs font-body-sm text-body-sm text-on-surface-variant" aria-label="Breadcrumb">
          @for (c of items(); track $index; let last = $last) {
            @if (c.route && !last) {
              <a [routerLink]="c.route" [queryParams]="c.queryParams" class="hover:text-on-surface">{{ c.label }}</a>
              <span class="material-symbols-outlined text-[14px]">chevron_right</span>
            } @else {
              <span class="text-on-surface font-medium">{{ c.label }}</span>
            }
          }
        </nav>
        <span class="flex items-center gap-1 font-label-code text-label-code text-secondary">
          <span class="material-symbols-outlined text-[16px]">verified</span> Verified authentic hardware
        </span>
      </div>
    </section>
  `,
})
export class ProductBreadcrumbComponent {
  readonly items = input.required<ProductDetail['breadcrumb']>();
}
