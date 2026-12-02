import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { OrderStatusFilter } from '@core/models';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';

@Component({
  selector: 'app-orders-toolbar',
  imports: [NumberFormatPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './orders-toolbar.component.html',
})
export class OrdersToolbarComponent {
  readonly query = input<string>('');
  readonly status = input.required<OrderStatusFilter>();
  readonly counts = input<Record<OrderStatusFilter, number> | undefined>(undefined);
  readonly selectedCount = input.required<number>();
  readonly exportHref = input.required<string>();
  readonly search = output<string>();
  readonly statusChange = output<OrderStatusFilter>();
  readonly bulkLabels = output<void>();

  protected readonly searchDraft = signal('');
  protected readonly filters: { code: OrderStatusFilter; label: string }[] = [
    { code: 'all', label: 'All Orders' },
    { code: 'unfulfilled', label: 'Unfulfilled' },
    { code: 'ready_to_ship', label: 'Ready to Ship' },
    { code: 'in_transit', label: 'In Transit' },
    { code: 'hold', label: 'On Hold / Fraud' },
    { code: 'returned', label: 'Returned' },
  ];
}
