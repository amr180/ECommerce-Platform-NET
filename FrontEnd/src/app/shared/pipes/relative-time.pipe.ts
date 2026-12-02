import { Pipe, PipeTransform } from '@angular/core';

/** ISO date → "12m ago", "2h ago", "1d ago", "89d ago". */
@Pipe({ name: 'timeAgo' })
export class RelativeTimePipe implements PipeTransform {
  transform(value: string | Date | null | undefined): string {
    if (!value) return '—';
    const diff = Date.now() - new Date(value).getTime();
    if (Number.isNaN(diff)) return '—';
    const min = Math.max(0, Math.floor(diff / 60000));
    if (min < 1) return 'just now';
    if (min < 60) return `${min}m ago`;
    const h = Math.floor(min / 60);
    if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24);
    return `${d}d ago`;
  }
}
