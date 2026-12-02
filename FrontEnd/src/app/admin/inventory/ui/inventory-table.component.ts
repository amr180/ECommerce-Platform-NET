import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { InventoryItem, InventoryRowAction } from '@core/models';
import { BadgeTone } from '@shared/ui/badge.component';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { ImgFallbackDirective } from '@shared/directives/img-fallback.directive';
import { BadgeComponent, EmptyStateComponent, PaginatorComponent } from '@shared/ui';

@Component({
  selector: 'app-inventory-table',
  imports: [MoneyPipe, NumberFormatPipe, ImgFallbackDirective, BadgeComponent, PaginatorComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './inventory-table.component.html',
})
export class InventoryTableComponent {
  readonly items = input.required<InventoryItem[]>();
  readonly total = input.required<number>();
  readonly page = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly selected = input.required<ReadonlySet<string>>();
  readonly toggle = output<string>();
  readonly toggleAll = output<boolean>();
  readonly pageChange = output<number>();
  readonly pageSizeChange = output<number>();
  readonly rowAction = output<{ item: InventoryItem; code: InventoryRowAction }>();

  protected readonly actionMeta: Record<InventoryRowAction, { icon: string; title: string }> = {
    adjust: { icon: 'edit_note', title: 'Quick count adjust' },
    history: { icon: 'history', title: 'Warehouse movement history' },
    reorder: { icon: 'restart_alt', title: 'Trigger reorder' },
    fast_reorder: { icon: 'bolt', title: 'Fast reorder' },
    expedite_po: { icon: 'rocket_launch', title: 'Expedite purchase order' },
    track_manifest: { icon: 'conveyor_belt', title: 'Track inbound manifest' },
  };

  protected readonly allSelected = computed(() => this.items().length > 0 && this.items().every((i) => this.selected().has(i.id)));
  protected readonly rangeLabel = computed(() => {
    const start = (this.page() - 1) * this.pageSize() + 1;
    return `${this.total() === 0 ? 0 : start} – ${Math.min(this.total(), start + this.items().length - 1)}`;
  });

  protected rowTint(i: InventoryItem): string {
    return i.state.code === 'out' ? 'bg-error-container/10' : i.state.code === 'low' ? 'bg-amber-50/20' : '';
  }
  protected healthText(i: InventoryItem): string {
    return i.state.code === 'out' ? 'text-error' : i.state.code === 'low' ? 'text-amber-600' : 'text-secondary';
  }
  protected healthBar(i: InventoryItem): string {
    return i.state.code === 'out' ? 'bg-error' : i.state.code === 'low' ? 'bg-amber-500' : 'bg-secondary';
  }
  protected stateTone(i: InventoryItem): BadgeTone {
    return ({ optimal: 'success', low: 'warning', out: 'critical', inbound: 'info' } as const)[i.state.code];
  }
}
