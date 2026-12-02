import { Pipe, PipeTransform, inject } from '@angular/core';
import { StoreConfigService } from '@core/config/store-config.service';

/** `{{ 14820 | num }}` → "14,820";  `{{ 12.9 | num:{percent:true} }}` → "12.9%" */
@Pipe({ name: 'num' })
export class NumberFormatPipe implements PipeTransform {
  private readonly config = inject(StoreConfigService);

  transform(
    value: number | null | undefined,
    opts?: { percent?: boolean; decimals?: number; signed?: boolean; compact?: boolean },
  ): string {
    if (value === null || value === undefined || Number.isNaN(value)) return '—';
    const decimals = opts?.decimals ?? (opts?.percent ? 1 : 0);
    const text = new Intl.NumberFormat(this.config.locale(), {
      notation: opts?.compact ? 'compact' : 'standard',
      minimumFractionDigits: opts?.compact ? 0 : decimals,
      maximumFractionDigits: decimals,
      signDisplay: opts?.signed ? 'exceptZero' : 'auto',
    }).format(value);
    return opts?.percent ? `${text}%` : text;
  }
}
