import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CustomerProfile } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { RouterLink } from '@angular/router';
import { AvatarComponent } from '@shared/ui';

@Component({
  selector: 'app-customer-spotlight',
  imports: [MoneyPipe, NumberFormatPipe, RouterLink, AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './customer-spotlight.component.html',
})
export class CustomerSpotlightComponent {
  readonly profile = input<CustomerProfile | undefined>(undefined);
  readonly credit = output<void>();
  readonly email = output<void>();
  readonly upgrade = output<void>();
}
