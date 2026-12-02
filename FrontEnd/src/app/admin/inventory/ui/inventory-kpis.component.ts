import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { InventorySummary } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-inventory-kpis',
  imports: [MoneyPipe, NumberFormatPipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './inventory-kpis.component.html',
})
export class InventoryKpisComponent {
  readonly summary = input<InventorySummary | undefined>(undefined);
}
