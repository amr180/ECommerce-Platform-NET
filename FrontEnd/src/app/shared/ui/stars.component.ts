import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Star rating (filled / half / empty) driven by a number — never hard-coded stars. */
@Component({
  selector: 'app-stars',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex' },
  template: `
    @for (s of stars(); track $index) {
      <span class="material-symbols-outlined" [class.filled]="s !== 'empty'" [style.font-size.px]="size()">{{ s === 'half' ? 'star_half' : 'star' }}</span>
    }
  `,
})
export class StarsComponent {
  readonly value = input.required<number>();
  readonly size = input(16);
  protected readonly stars = computed<('full' | 'half' | 'empty')[]>(() => {
    const v = this.value();
    return Array.from({ length: 5 }, (_, i) => (v >= i + 0.75 ? 'full' : v >= i + 0.25 ? 'half' : 'empty'));
  });
}
