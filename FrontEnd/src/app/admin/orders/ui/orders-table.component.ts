import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { OrderRowAction, OrderSummary } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { ImgFallbackDirective } from '@shared/directives/img-fallback.directive';
import { AvatarComponent, BadgeComponent, EmptyStateComponent, PaginatorComponent, orderStatusTone } from '@shared/ui';

@Component({
  selector: 'app-orders-table',
  imports: [AvatarComponent, BadgeComponent, EmptyStateComponent, PaginatorComponent, MoneyPipe, NumberFormatPipe, ImgFallbackDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './orders-table.component.html',
})
export class OrdersTableComponent {
  readonly orders = input.required<OrderSummary[]>();
  readonly total = input.required<number>();
  readonly page = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly selected = input.required<ReadonlySet<string>>();
  readonly toggle = output<string>();
  readonly toggleAll = output<boolean>();
  readonly clearSelection = output<void>();
  readonly queueSelected = output<void>();
  readonly pageChange = output<number>();
  readonly rowAction = output<{ order: OrderSummary; code: OrderRowAction }>();

  protected readonly tone = orderStatusTone;
  protected readonly openMenu = signal<string | null>(null);

  protected readonly allSelected = computed(() => this.orders().length > 0 && this.orders().every((o) => this.selected().has(o.id)));
  protected readonly rangeLabel = computed(() => {
    const start = (this.page() - 1) * this.pageSize() + 1;
    return `${this.total() === 0 ? 0 : start} - ${Math.min(this.total(), start + this.orders().length - 1)}`;
  });

  protected time(iso: string): string {
    return new Date(iso).toLocaleTimeString([], { hour12: false });
  }

  protected dayLabel(iso: string): string {
    const d = new Date(iso);
    const day = d.toDateString() === new Date().toDateString() ? 'Today' : d.toLocaleDateString([], { weekday: 'short' });
    return `${day}, ${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}`;
  }

  /** The menu depends on where the order is in the fulfilment flow. */
  protected actions(o: OrderSummary): { code: OrderRowAction; label: string; icon: string; danger?: boolean }[] {
    switch (o.status) {
      case 'on_hold':
        return [
          { code: 'fraud_dossier', label: 'View Fraud Dossier', icon: 'security' },
          { code: 'manual_override', label: 'Manual Override & Pass', icon: 'check_circle' },
          { code: 'void_blacklist', label: 'Void & Blacklist', icon: 'block', danger: true },
        ];
      case 'pending':
      case 'ready_to_pack':
        return [
          { code: 'generate_label', label: 'Generate Label', icon: 'qr_code_scanner' },
          { code: 'print_invoice', label: 'Print Invoice', icon: 'receipt_long' },
          { code: 'hold', label: 'Hold / Cancel', icon: 'cancel', danger: true },
        ];
      case 'awaiting_carrier':
        return [
          { code: 'reprint_label', label: 'Reprint Label', icon: 'print' },
          { code: 'tax_invoice', label: 'Tax Invoice', icon: 'receipt' },
        ];
      case 'in_transit':
      case 'out_for_delivery':
        return [
          { code: 'live_tracking', label: 'Live Tracking', icon: 'location_searching' },
          { code: 'download_slip', label: 'Download Slip', icon: 'receipt' },
        ];
      default:
        return [{ code: 'print_invoice', label: 'Print Invoice', icon: 'receipt_long' }];
    }
  }

  protected run(order: OrderSummary, code: OrderRowAction): void {
    this.openMenu.set(null);
    this.rowAction.emit({ order, code });
  }
}
