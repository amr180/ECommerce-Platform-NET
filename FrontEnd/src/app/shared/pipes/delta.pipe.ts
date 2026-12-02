import { Pipe, PipeTransform, inject } from '@angular/core';
import { StoreConfigService } from '@core/config/store-config.service';
import { Delta } from '@core/models';

/** Formats a `Delta` as "+14.2%", "+$6.80", "-0.4%" … */
@Pipe({ name: 'delta' })
export class DeltaPipe implements PipeTransform {
  private readonly config = inject(StoreConfigService);

  transform(d: Delta | null | undefined): string {
    if (!d) return '';
    const locale = this.config.locale();
    const sign = d.value > 0 ? '+' : d.value < 0 ? '-' : '';
    const abs = Math.abs(d.value);
    switch (d.unit) {
      case 'currency':
        return `${sign}${new Intl.NumberFormat(locale, { style: 'currency', currency: this.config.currency() }).format(abs)}`;
      case 'percent':
        return `${sign}${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(abs)}%`;
      case 'points':
        return `${sign}${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(abs)}pp`;
      default:
        return `${sign}${new Intl.NumberFormat(locale).format(abs)}`;
    }
  }
}
