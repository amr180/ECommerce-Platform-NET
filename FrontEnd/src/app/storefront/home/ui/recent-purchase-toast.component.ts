import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { CatalogApi } from '@core/api/store/catalog.api';
import { RecentPurchase } from '@core/models';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';

/** Social-proof toast driven by REAL recent purchases from the API (shows nothing when there are none). */
@Component({
  selector: 'app-recent-purchase-toast',
  imports: [RelativeTimePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (current(); as p) {
      <aside class="fixed bottom-6 left-6 z-40 max-w-xs bg-primary/95 backdrop-blur-md text-on-primary px-space-md py-space-sm rounded-2xl shadow-xl flex items-start gap-space-sm" role="status">
        <div class="flex-1 min-w-0">
          <div class="font-title-md text-body-md font-semibold">🔥 {{ p.buyerLabel }}</div>
          <div class="font-body-sm text-primary-fixed-dim truncate">Purchased {{ p.productName }}</div>
          <div class="font-label-code text-[11px] text-secondary-fixed">{{ p.occurredAt | timeAgo }} • Verified Purchase</div>
        </div>
        <button type="button" class="opacity-70 hover:opacity-100" (click)="current.set(null)" aria-label="Dismiss"><span class="material-symbols-outlined text-[18px]">close</span></button>
      </aside>
    }
  `,
})
export class RecentPurchaseToastComponent {
  private readonly api = inject(CatalogApi);
  protected readonly current = signal<RecentPurchase | null>(null);

  constructor() {
    const timers: ReturnType<typeof setTimeout>[] = [];
    inject(DestroyRef).onDestroy(() => timers.forEach(clearTimeout));
    this.api.recentPurchases().subscribe({
      next: (list) => {
        list.slice(0, 5).forEach((p, i) => {
          timers.push(setTimeout(() => this.current.set(p), 8000 + i * 30000));
          timers.push(setTimeout(() => this.current.set(null), 8000 + i * 30000 + 7000));
        });
      },
      error: () => undefined,
    });
  }
}
