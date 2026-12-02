import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DashboardOverview } from '@core/models';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { SkeletonComponent } from '@shared/ui';

@Component({
  selector: 'app-funnel-card',
  imports: [NumberFormatPipe, SkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './funnel-card.component.html',
})
export class FunnelCardComponent {
  readonly overview = input<DashboardOverview | undefined>(undefined);
}
