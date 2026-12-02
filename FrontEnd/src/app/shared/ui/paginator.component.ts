import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

/** Windowed page buttons: 1 2 3 … N (matches the tables of the admin design). */
@Component({
  selector: 'app-paginator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center gap-space-xs">
      <button type="button" class="px-space-sm h-7 rounded border border-outline-variant bg-surface-container-lowest text-on-surface-variant font-body-sm text-body-sm hover:bg-surface-container-low disabled:opacity-40" [disabled]="page() <= 1" (click)="go(page() - 1)" aria-label="Previous page">
        <span class="material-symbols-outlined text-[16px] align-middle">chevron_left</span>
      </button>
      @for (p of pages(); track $index) {
        @if (p === null) {
          <span class="px-1 text-on-surface-variant">…</span>
        } @else {
          <button type="button" class="min-w-7 h-7 px-space-xs rounded font-tabular-data text-tabular-data" [class]="p === page() ? 'bg-primary text-on-primary' : 'border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'" (click)="go(p)">{{ p }}</button>
        }
      }
      <button type="button" class="px-space-sm h-7 rounded border border-outline-variant bg-surface-container-lowest text-on-surface-variant font-body-sm text-body-sm hover:bg-surface-container-low disabled:opacity-40" [disabled]="page() >= totalPages()" (click)="go(page() + 1)" aria-label="Next page">
        <span class="material-symbols-outlined text-[16px] align-middle">chevron_right</span>
      </button>
    </div>
  `,
})
export class PaginatorComponent {
  readonly page = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly total = input.required<number>();
  readonly pageChange = output<number>();

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize())));
  protected readonly pages = computed<(number | null)[]>(() => {
    const total = this.totalPages();
    const current = this.page();
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const set = new Set([1, 2, 3, total, current - 1, current, current + 1].filter((n) => n >= 1 && n <= total));
    const sorted = [...set].sort((a, b) => a - b);
    const out: (number | null)[] = [];
    sorted.forEach((n, i) => {
      if (i > 0 && n - sorted[i - 1] > 1) out.push(null);
      out.push(n);
    });
    return out;
  });

  protected go(p: number): void {
    if (p >= 1 && p <= this.totalPages() && p !== this.page()) this.pageChange.emit(p);
  }
}
