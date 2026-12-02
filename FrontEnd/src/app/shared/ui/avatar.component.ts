import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { initialsOf } from '@core/util/initials';
import { ImgFallbackDirective } from '../directives/img-fallback.directive';

/** Round avatar: the API image when present, otherwise initials. Size comes from the `class` on the host. */
@Component({
  selector: 'app-avatar',
  imports: [ImgFallbackDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex shrink-0 rounded-full overflow-hidden' },
  template: `
    @if (src()) {
      <img [appImg]="src()" [alt]="name()" class="w-full h-full object-cover" />
    } @else {
      <span class="w-full h-full flex items-center justify-center bg-surface-container-high text-on-surface font-label-code text-[11px] font-semibold">{{ initials() }}</span>
    }
  `,
})
export class AvatarComponent {
  readonly name = input.required<string>();
  readonly src = input<string | null | undefined>();
  protected readonly initials = computed(() => initialsOf(this.name()));
}
