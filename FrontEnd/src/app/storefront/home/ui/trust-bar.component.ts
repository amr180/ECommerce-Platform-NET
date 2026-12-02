import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Highlight } from '@core/models';

@Component({
  selector: 'app-trust-bar',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './trust-bar.component.html',
})
export class TrustBarComponent {
  readonly items = input.required<Highlight[]>();
}
