import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ReviewSummary } from '@core/models';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';
import { AvatarComponent, EmptyStateComponent, SkeletonComponent, StarsComponent } from '@shared/ui';

@Component({
  selector: 'app-product-reviews',
  imports: [StarsComponent, AvatarComponent, EmptyStateComponent, SkeletonComponent, NumberFormatPipe, RelativeTimePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <section id="reviews" class="w-full max-w-7xl mx-auto px-gutter py-space-xl scroll-mt-32">
      <div class="flex flex-col gap-space-lg">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-space-sm">
          <div>
            <span class="font-label-code text-label-code text-secondary font-bold uppercase tracking-wider">Independent Community Validation</span>
            <h2 class="font-headline-lg text-headline-lg font-bold text-primary tracking-tight mt-1">Real Reviews from Verified Buyers</h2>
          </div>
          <button type="button" class="px-space-md py-space-xs rounded-xl bg-surface-container-lowest shadow-sm text-primary font-body-md font-medium hover:bg-surface-container-low flex items-center gap-space-xs" (click)="write.emit()">
            <span class="material-symbols-outlined text-[18px]">rate_review</span> Write a Review
          </button>
        </div>

        @if (summary(); as s) {
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
            <div class="lg:col-span-4 bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-sm self-start">
              <div class="flex items-center gap-space-sm">
                <span class="font-display-lg text-display-lg font-bold text-primary font-tabular-data">{{ s.average | num: { decimals: 1 } }}</span>
                <app-stars class="text-amber-500" [value]="s.average" [size]="20" />
              </div>
              <div class="font-body-sm text-on-surface-variant">Based on {{ s.total | num }} verified orders</div>
              <div class="font-label-code text-label-code text-secondary font-semibold">{{ s.satisfactionPercent }}% Buyer Satisfaction Score</div>
              <div class="flex flex-col gap-space-xs mt-space-xs">
                @for (b of s.breakdown; track b.stars) {
                  <div class="flex items-center gap-space-xs font-label-code text-label-code text-on-surface-variant">
                    <span class="w-14 shrink-0 whitespace-nowrap">{{ b.stars }} Star</span>
                    <div class="flex-1 h-1.5 rounded-full bg-surface-container-high overflow-hidden"><div class="h-full rounded-full bg-amber-500" [style.width.%]="b.percent"></div></div>
                    <span class="w-10 text-right font-tabular-data">{{ b.percent | num: { decimals: 1 } }}%</span>
                  </div>
                }
              </div>
            </div>
            <div class="lg:col-span-8 flex flex-col gap-space-md">
              @for (r of s.items; track r.id) {
                <article class="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-xs">
                  <div class="flex items-center justify-between">
                    <app-stars class="text-amber-500" [value]="r.rating" [size]="16" />
                    <span class="font-body-sm text-on-surface-variant">{{ r.createdAt | timeAgo }}</span>
                  </div>
                  @if (r.title) { <h3 class="font-title-md text-title-md font-bold text-primary">{{ r.title }}</h3> }
                  <p class="font-body-md text-on-surface-variant">“{{ r.body }}”</p>
                  <div class="flex items-center gap-space-sm pt-space-xs">
                    <app-avatar class="w-8 h-8" [name]="r.authorName" />
                    <div>
                      <div class="font-body-md font-semibold text-on-surface leading-none">{{ r.authorName }}</div>
                      @if (r.verified) {
                        <div class="font-label-code text-[11px] text-secondary flex items-center gap-1 mt-1"><span class="material-symbols-outlined text-[14px]">verified</span> Verified Buyer{{ r.variantName ? ' • ' + r.variantName : '' }}</div>
                      }
                    </div>
                  </div>
                </article>
              } @empty {
                <app-empty-state icon="rate_review" title="No reviews yet" hint="Be the first to share your experience." />
              }
            </div>
          </div>
        } @else {
          <app-skeleton height="18rem" />
        }
      </div>
    </section>
  `,
})
export class ProductReviewsComponent {
  readonly summary = input<ReviewSummary | undefined>();
  readonly write = output<void>();
}
