import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Switch used across the settings screens (same look as the design's checkbox-peer toggle). */
@Component({
  selector: 'app-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="relative inline-flex items-center cursor-pointer">
      <input type="checkbox" class="sr-only peer" [checked]="checked()" [disabled]="disabled()" [attr.aria-label]="label()" (change)="changed.emit($any($event.target).checked)" />
      <div
        class="w-11 h-6 bg-surface-container-high peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-surface-container-lowest after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-surface-container-lowest after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary peer-disabled:opacity-50"
      ></div>
    </label>
  `,
})
export class ToggleComponent {
  readonly checked = input.required<boolean>();
  readonly disabled = input(false);
  readonly label = input('Toggle');
  readonly changed = output<boolean>();
}
