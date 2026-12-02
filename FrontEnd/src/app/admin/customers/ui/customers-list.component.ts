import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CrmCustomer, CustomerSegmentCode, CustomersSummary } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';
import { AvatarComponent, EmptyStateComponent, PaginatorComponent } from '@shared/ui';

@Component({
  selector: 'app-customers-list',
  imports: [MoneyPipe, NumberFormatPipe, RelativeTimePipe, AvatarComponent, PaginatorComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './customers-list.component.html',
})
export class CustomersListComponent {
  readonly customers = input.required<CrmCustomer[]>();
  readonly total = input.required<number>();
  readonly page = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly segments = input.required<CustomersSummary['segments']>();
  readonly segment = input.required<CustomerSegmentCode>();
  readonly sort = input.required<string>();
  readonly query = input<string>('');
  readonly selected = input.required<ReadonlySet<string>>();
  readonly search = output<string>();
  readonly segmentChange = output<CustomerSegmentCode>();
  readonly sortChange = output<string>();
  readonly toggle = output<string>();
  readonly toggleAll = output<boolean>();
  readonly pageChange = output<number>();
  readonly open = output<string>();
  readonly spotlight = output<string>();
  readonly credit = output<CrmCustomer>();
  readonly email = output<CrmCustomer>();

  protected readonly allSelected = computed(() => this.customers().length > 0 && this.customers().every((c) => this.selected().has(c.id)));
  protected readonly rangeLabel = computed(() => {
    const start = (this.page() - 1) * this.pageSize() + 1;
    return `${this.total() === 0 ? 0 : start} - ${Math.min(this.total(), start + this.customers().length - 1)}`;
  });

  protected segTone(tone: CrmCustomer['segment']['tone']): string {
    return tone === 'risk'
      ? 'bg-error-container text-on-error-container'
      : tone === 'regular'
        ? 'bg-surface-container text-on-surface-variant'
        : 'bg-secondary-container text-on-secondary-container';
  }
}
