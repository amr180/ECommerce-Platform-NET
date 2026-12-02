import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { OrdersSummary } from '@core/models';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';

@Component({
  selector: 'app-orders-header',
  imports: [RelativeTimePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './orders-header.component.html',
})
export class OrdersHeaderComponent {
  readonly summary = input<OrdersSummary | undefined>(undefined);
  readonly refresh = output<void>();
}
