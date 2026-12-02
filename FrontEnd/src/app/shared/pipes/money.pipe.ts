import { Pipe, PipeTransform, inject } from '@angular/core';
import { StoreConfigService } from '@core/config/store-config.service';

/** `{{ 1234.5 | money }}` → "$1,234.50" using the currency/locale of the store configuration. */
@Pipe({ name: 'money' })
export class MoneyPipe implements PipeTransform {
  private readonly config = inject(StoreConfigService);

  transform(value: number | null | undefined, opts?: { currency?: string; compact?: boolean; signed?: boolean; decimals?: number }): string {
    if (value === null || value === undefined || Number.isNaN(value)) return '—';
    const fmt = new Intl.NumberFormat(this.config.locale(), {
      style: 'currency',
      currency: opts?.currency ?? this.config.currency(),
      notation: opts?.compact ? 'compact' : 'standard',
      minimumFractionDigits: opts?.decimals ?? (opts?.compact ? 0 : 2),
      maximumFractionDigits: opts?.decimals ?? (opts?.compact ? 1 : 2),
      signDisplay: opts?.signed ? 'exceptZero' : 'auto',
    });
    return fmt.format(value);
  }
}
