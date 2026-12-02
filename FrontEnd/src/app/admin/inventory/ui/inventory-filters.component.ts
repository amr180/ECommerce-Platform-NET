import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { InventoryPage, InventoryStatusFilter } from '@core/models';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';

@Component({
  selector: 'app-inventory-filters',
  imports: [NumberFormatPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './inventory-filters.component.html',
})
export class InventoryFiltersComponent {
  readonly data = input<InventoryPage | undefined>(undefined);
  readonly query = input<string>('');
  readonly hubId = input<string>('');
  readonly classId = input<string>('');
  readonly status = input.required<InventoryStatusFilter>();
  readonly exportHref = input.required<string>();
  readonly search = output<string>();
  readonly hubChange = output<string>();
  readonly classChange = output<string>();
  readonly statusChange = output<InventoryStatusFilter>();

  protected readonly filters: { code: InventoryStatusFilter; label: string; dot?: string }[] = [
    { code: 'all', label: 'All SKUs' },
    { code: 'in_stock', label: 'In Stock' },
    { code: 'low', label: 'Low Stock', dot: 'bg-amber-500' },
    { code: 'out', label: 'Out of Stock', dot: 'bg-error' },
    { code: 'restock_scheduled', label: 'Restock Scheduled', dot: 'bg-primary' },
  ];
}
