import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DashboardOverview, SystemStatus } from '@core/models';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard-header',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './dashboard-header.component.html',
})
export class DashboardHeaderComponent {
  readonly status = input<SystemStatus | undefined>(undefined);
  readonly overview = input<DashboardOverview | undefined>(undefined);
  readonly exportHref = input.required<string>();
}
