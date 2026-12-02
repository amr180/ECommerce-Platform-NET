import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DashboardOverview } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { DeltaPipe } from '@shared/pipes/delta.pipe';
import { RouterLink } from '@angular/router';
import { SparklineComponent, trendIcon, trendTextClass } from '@shared/ui';

@Component({
  selector: 'app-kpi-cards',
  imports: [RouterLink, MoneyPipe, NumberFormatPipe, DeltaPipe, SparklineComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './kpi-cards.component.html',
})
export class KpiCardsComponent {
  readonly overview = input<DashboardOverview | undefined>(undefined);

  protected readonly trendIcon = trendIcon;
  protected readonly trendTextClass = trendTextClass;
}
