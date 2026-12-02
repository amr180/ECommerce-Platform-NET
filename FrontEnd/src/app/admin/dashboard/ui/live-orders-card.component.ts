import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { OrderSummary } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { RouterLink } from '@angular/router';
import { AvatarComponent, BadgeComponent, EmptyStateComponent, orderStatusTone } from '@shared/ui';

@Component({
  selector: 'app-live-orders-card',
  imports: [RouterLink, AvatarComponent, BadgeComponent, EmptyStateComponent, MoneyPipe, NumberFormatPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './live-orders-card.component.html',
})
export class LiveOrdersCardComponent {
  readonly orders = input.required<OrderSummary[]>();
  readonly total = input.required<number>();

  protected readonly orderTone = orderStatusTone;
}
