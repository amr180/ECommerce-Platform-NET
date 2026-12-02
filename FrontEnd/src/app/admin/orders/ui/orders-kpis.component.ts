import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { OrdersSummary } from '@core/models';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';

@Component({
  selector: 'app-orders-kpis',
  imports: [NumberFormatPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './orders-kpis.component.html',
})
export class OrdersKpisComponent {
  readonly summary = input<OrdersSummary | undefined>(undefined);

  /** share of the open workload, used for the thin progress bars */
  protected pct(count: number): number {
    const s = this.summary();
    if (!s) return 0;
    const total = s.pendingFulfillment.count + s.expressPriority.count + s.fraudReview.count + s.readyToShip.count;
    return total ? Math.round((count / total) * 100) : 0;
  }
}
