import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Pulsing placeholder block used while a section waits for its API response. */
@Component({
  selector: 'app-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block animate-pulse rounded bg-surface-container-high', '[style.height]': 'height()', '[style.width]': 'width()' },
  template: '',
})
export class SkeletonComponent {
  readonly height = input('1rem');
  readonly width = input('100%');
}
