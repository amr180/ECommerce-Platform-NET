import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Tiny trend line + soft area (64×24 viewBox). Colour comes from `currentColor`. */
@Component({
  selector: 'app-sparkline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-block' },
  template: `
    @if (line(); as l) {
      <svg class="w-full h-full" fill="none" viewBox="0 0 64 24" preserveAspectRatio="none" aria-hidden="true">
        <path [attr.d]="l" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" vector-effect="non-scaling-stroke" />
        <path [attr.d]="area()" fill="currentColor" fill-opacity="0.12" />
      </svg>
    }
  `,
})
export class SparklineComponent {
  readonly values = input.required<number[]>();

  private readonly pts = computed(() => {
    const v = this.values();
    if (v.length < 2) return [];
    const min = Math.min(...v);
    const max = Math.max(...v);
    const span = max - min || 1;
    return v.map((n, i) => [1 + (i * 62) / (v.length - 1), 21 - ((n - min) / span) * 18] as const);
  });
  protected readonly line = computed(() => {
    const p = this.pts();
    return p.length ? 'M' + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') : '';
  });
  protected readonly area = computed(() => {
    const p = this.pts();
    return p.length ? `${this.line()}V24H1Z` : '';
  });
}
