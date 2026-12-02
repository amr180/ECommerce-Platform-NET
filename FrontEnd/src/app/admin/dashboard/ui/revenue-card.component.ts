import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { AnalyticsRange, RevenueSeries } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { RevenueChartComponent, SkeletonComponent } from '@shared/ui';

@Component({
  selector: 'app-revenue-card',
  imports: [MoneyPipe, NumberFormatPipe, RevenueChartComponent, SkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './revenue-card.component.html',
})
export class RevenueCardComponent {
  readonly series = input<RevenueSeries | undefined>(undefined);
  readonly range = input.required<AnalyticsRange>();
  readonly rangeChange = output<AnalyticsRange>();

  protected readonly ranges: { code: AnalyticsRange; label: string }[] = [
    { code: '7d', label: '7D' },
    { code: '30d', label: '30D' },
    { code: '90d', label: '90D' },
    { code: 'ytd', label: 'YTD' },
  ];
}
