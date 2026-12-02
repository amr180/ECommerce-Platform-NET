import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { InventoryHub } from '@core/models';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';

@Component({
  selector: 'app-capacity-card',
  imports: [NumberFormatPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './capacity-card.component.html',
})
export class CapacityCardComponent {
  readonly hubs = input.required<InventoryHub[]>();
}
