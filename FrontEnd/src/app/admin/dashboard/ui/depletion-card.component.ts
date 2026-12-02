import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { StockAlert } from '@core/models';

@Component({
  selector: 'app-depletion-card',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './depletion-card.component.html',
})
export class DepletionCardComponent {
  readonly alerts = input.required<StockAlert[]>();
  readonly reorder = output<string>();
}
