import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { FaqItem } from '@core/models';

@Component({
  selector: 'app-faq-section',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './faq-section.component.html',
})
export class FaqSectionComponent {
  readonly faqs = input.required<FaqItem[]>();

  protected readonly openId = signal<string | null>(null);
  protected toggle(id: string): void {
    this.openId.update((cur) => (cur === id ? null : id));
  }
}
