import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CustomersSummary } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { DeltaPipe } from '@shared/pipes/delta.pipe';
import { trendIcon } from '@shared/ui';

@Component({
  selector: 'app-customers-kpis',
  imports: [MoneyPipe, NumberFormatPipe, DeltaPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './customers-kpis.component.html',
})
export class CustomersKpisComponent {
  readonly summary = input<CustomersSummary | undefined>(undefined);

  protected readonly trendIcon = trendIcon;
}
