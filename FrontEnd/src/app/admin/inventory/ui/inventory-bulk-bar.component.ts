import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-inventory-bulk-bar',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './inventory-bulk-bar.component.html',
})
export class InventoryBulkBarComponent {
  readonly count = input.required<number>();
  readonly safety = output<void>();
  readonly groupPo = output<void>();
  readonly transfer = output<void>();
}
