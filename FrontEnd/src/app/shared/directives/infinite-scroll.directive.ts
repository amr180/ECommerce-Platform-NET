import { Directive, ElementRef, NgZone, OnDestroy, OnInit, inject, input, output } from '@angular/core';

/**
 * Sentinel for infinite lists: emits `reached` when the element is within `margin` px below the viewport
 * (or already above it — e.g. after a fast scroll / End key / scrollbar drag).
 *
 * A plain IntersectionObserver misses the case where the page jumps past the sentinel in one frame, so this uses
 * a passive, rAF-throttled scroll listener that runs outside Angular's zone (no change detection while scrolling).
 * Render the sentinel only while more data can be loaded; it is re-created after every page so it re-checks itself.
 */
@Directive({ selector: '[appInfiniteScroll]' })
export class InfiniteScrollDirective implements OnInit, OnDestroy {
  /** distance (px) below the fold at which the next page is requested */
  readonly margin = input(700);
  readonly reached = output<void>();

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private frame = 0;
  private fired = false;
  private readonly check = () => {
    this.frame = 0;
    if (this.fired) return;
    if (this.el.nativeElement.getBoundingClientRect().top <= window.innerHeight + this.margin()) {
      this.fired = true; // one emit per sentinel instance
      this.zone.run(() => this.reached.emit());
    }
  };
  private readonly schedule = () => {
    if (!this.frame && !this.fired) this.frame = requestAnimationFrame(this.check);
  };

  ngOnInit(): void {
    this.zone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.schedule, { passive: true });
      window.addEventListener('resize', this.schedule, { passive: true });
      this.schedule(); // already visible on first paint (short lists / tall screens)
    });
  }

  ngOnDestroy(): void {
    window.removeEventListener('scroll', this.schedule);
    window.removeEventListener('resize', this.schedule);
    if (this.frame) cancelAnimationFrame(this.frame);
  }
}
