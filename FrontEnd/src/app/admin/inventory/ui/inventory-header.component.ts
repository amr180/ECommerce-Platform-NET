import { ChangeDetectionStrategy, Component, output } from '@angular/core';

@Component({
  selector: 'app-inventory-header',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './inventory-header.component.html',
})
export class InventoryHeaderComponent {
  readonly importCsv = output<void>();
  readonly transfer = output<void>();
  readonly purchaseOrder = output<void>();
}
