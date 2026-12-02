import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type BadgeTone = 'success' | 'success-soft' | 'critical' | 'critical-solid' | 'warning' | 'info' | 'neutral' | 'neutral-high';

const TONES: Record<BadgeTone, string> = {
  success: 'bg-secondary-container text-on-secondary-container',
  'success-soft': 'bg-secondary-fixed/25 text-secondary',
  critical: 'bg-error-container text-on-error-container',
  'critical-solid': 'bg-error text-on-error',
  warning: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
  info: 'bg-primary-fixed text-on-primary-fixed-variant',
  neutral: 'bg-surface-container text-on-surface-variant',
  'neutral-high': 'bg-surface-container-high text-on-surface',
};

/** Pill badge — tones follow DESIGN.md "Status Badges & Chips". */
@Component({
  selector: 'app-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span [class]="classes()"><ng-content /></span>`,
})
export class BadgeComponent {
  readonly tone = input<BadgeTone>('neutral');
  readonly uppercase = input(false);
  protected readonly classes = computed(
    () =>
      `inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-label-code font-medium whitespace-nowrap ${TONES[this.tone()]}${this.uppercase() ? ' uppercase tracking-wider' : ''}`,
  );
}
