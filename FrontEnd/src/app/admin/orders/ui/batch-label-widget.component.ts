import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { LabelOptions, LabelQueueItem } from '@core/models';

@Component({
  selector: 'app-batch-label-widget',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './batch-label-widget.component.html',
})
export class BatchLabelWidgetComponent {
  readonly queue = input.required<LabelQueueItem[]>();
  readonly options = input<LabelOptions | undefined>(undefined);
  readonly formatCode = input.required<string>();
  readonly stationCode = input.required<string>();
  readonly busy = input.required<boolean>();
  readonly remove = output<string>();
  readonly formatChange = output<string>();
  readonly stationChange = output<string>();
  readonly print = output<void>();

  protected readonly collapsed = signal(false);
}
