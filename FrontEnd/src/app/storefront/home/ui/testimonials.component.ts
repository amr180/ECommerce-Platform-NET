import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Review } from '@core/models';
import { initialsOf } from '@core/util/initials';
import { StarsComponent } from '@shared/ui';

@Component({
  selector: 'app-testimonials',
  imports: [StarsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './testimonials.component.html',
})
export class TestimonialsComponent {
  readonly reviews = input.required<Review[]>();

  protected readonly initials = initialsOf;
}
