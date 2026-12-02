import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center justify-center gap-space-xs py-space-xl text-center text-on-surface-variant">
      <span class="material-symbols-outlined text-[32px] text-outline">{{ icon() }}</span>
      <div class="font-title-md text-title-md text-on-surface">{{ title() }}</div>
      @if (hint()) {
        <div class="font-body-md text-body-md max-w-sm">{{ hint() }}</div>
      }
      <ng-content />
    </div>
  `,
})
export class EmptyStateComponent {
  readonly icon = input('inbox');
  readonly title = input('Nothing here yet');
  readonly hint = input<string>();
}
