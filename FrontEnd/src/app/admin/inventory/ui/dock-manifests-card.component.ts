import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { InboundBoard } from '@core/models';

@Component({
  selector: 'app-dock-manifests-card',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './dock-manifests-card.component.html',
})
export class DockManifestsCardComponent {
  readonly board = input.required<InboundBoard>();

  protected readonly expanded = signal(false);
  protected readonly visible = computed(() => (this.expanded() ? this.board().items : this.board().items.slice(0, 2)));
}
