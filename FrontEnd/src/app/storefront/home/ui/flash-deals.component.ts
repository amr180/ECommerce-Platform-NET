import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DealsBlock, ProductSummary } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { ImgFallbackDirective } from '@shared/directives/img-fallback.directive';
import { RouterLink } from '@angular/router';
import { CountdownComponent } from '@shared/ui';

@Component({
  selector: 'app-flash-deals',
  imports: [MoneyPipe, NumberFormatPipe, ImgFallbackDirective, RouterLink, CountdownComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './flash-deals.component.html',
})
export class FlashDealsComponent {
  readonly deals = input<DealsBlock | undefined>(undefined);
  readonly claim = output<ProductSummary>();
}
