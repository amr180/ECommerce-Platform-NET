import { Delta } from '@core/models';

/** Text colour for a delta: green when good for the business, red when bad. */
export function trendTextClass(d: Pick<Delta, 'trend'> | undefined): string {
  return d?.trend === 'negative' ? 'text-error' : d?.trend === 'neutral' ? 'text-on-surface-variant' : 'text-secondary';
}

export function trendIcon(d: Pick<Delta, 'value'> | undefined, style: 'trending' | 'arrow' = 'trending'): string {
  const up = (d?.value ?? 0) >= 0;
  return style === 'trending' ? (up ? 'trending_up' : 'trending_down') : up ? 'arrow_upward' : 'arrow_downward';
}
