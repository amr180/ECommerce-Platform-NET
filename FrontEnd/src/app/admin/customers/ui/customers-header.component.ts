import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-customers-header',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './customers-header.component.html',
})
export class CustomersHeaderComponent {
  readonly exportHref = input.required<string>();
  readonly create = output<void>();
}
