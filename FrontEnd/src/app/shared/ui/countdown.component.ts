import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, signal } from '@angular/core';

/** Live countdown to an ISO date, rendered as hh:mm:ss (or mm:ss when `short`). */
@Component({
  selector: 'app-countdown',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `{{ text() }}`,
})
export class CountdownComponent {
  readonly until = input.required<string | null | undefined>();
  readonly short = input(false);
  readonly expiredLabel = input('00:00');

  private readonly now = signal(Date.now());

  constructor() {
    const timer = setInterval(() => this.now.set(Date.now()), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected readonly text = computed(() => {
    const until = this.until();
    if (!until) return this.expiredLabel();
    const secs = Math.max(0, Math.floor((new Date(until).getTime() - this.now()) / 1000));
    const pad = (n: number) => String(n).padStart(2, '0');
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return this.short() && h === 0 ? `${pad(m)}:${pad(s)}` : `${pad(h)}:${pad(m)}:${pad(s)}`;
  });
}
