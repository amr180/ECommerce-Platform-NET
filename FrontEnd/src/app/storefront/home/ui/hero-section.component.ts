import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { HomeHero } from '@core/models';
import { MoneyPipe } from '@shared/pipes/money.pipe';
import { NumberFormatPipe } from '@shared/pipes/number-format.pipe';
import { ImgFallbackDirective } from '@shared/directives/img-fallback.directive';
import { RouterLink } from '@angular/router';
import { CountdownComponent, StarsComponent } from '@shared/ui';

@Component({
  selector: 'app-hero-section',
  imports: [MoneyPipe, NumberFormatPipe, ImgFallbackDirective, RouterLink, StarsComponent, CountdownComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  templateUrl: './hero-section.component.html',
})
export class HeroSectionComponent {
  readonly hero = input<HomeHero | undefined>(undefined);
  readonly buyNow = output<void>();
}
