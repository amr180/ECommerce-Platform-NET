import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { HubNetwork } from '@core/models';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-hub-network-card',
  imports: [NumberFormatPipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './hub-network-card.component.html',
})
export class HubNetworkCardComponent {
  readonly network = input.required<HubNetwork>();
}
