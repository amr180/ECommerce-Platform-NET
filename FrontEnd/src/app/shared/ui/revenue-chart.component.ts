import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MoneyPipe } from '../pipes/money.pipe';
import { RevenuePoint } from '@core/models';

const W = 760;
const H = 260;
const X0 = 50;
const X1 = 750;
const Y_TOP = 20;
const Y_BASE = 230;

/** Smooth path through points (Catmull-Rom → cubic Bézier). */
function smooth(pts: readonly (readonly [number, number])[]): string {
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

@Component({
  selector: 'app-revenue-chart',
  imports: [MoneyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative w-full h-[260px] sm:h-[300px]">
      <!-- y axis labels (HTML so they never stretch with the SVG) -->
      @for (t of ticks(); track t.label) {
        <span class="absolute left-0 font-tabular-data text-[10px] text-outline -translate-y-1/2" [style.top.%]="t.topPercent">{{ t.label }}</span>
      }
      <div class="absolute inset-y-0 right-0 left-8 sm:left-10">
        <svg class="w-full h-full" [attr.viewBox]="'40 0 720 ' + H" preserveAspectRatio="none" role="img" aria-label="Gross sales and net margin over time">
          <defs>
            <linearGradient id="grossGrad" x1="0%" x2="0%" y1="0%" y2="100%">
              <stop offset="0%" stop-color="#091426" stop-opacity="0.18" />
              <stop offset="100%" stop-color="#091426" stop-opacity="0" />
            </linearGradient>
            <linearGradient id="netGrad" x1="0%" x2="0%" y1="0%" y2="100%">
              <stop offset="0%" stop-color="#006c4a" stop-opacity="0.25" />
              <stop offset="100%" stop-color="#006c4a" stop-opacity="0" />
            </linearGradient>
          </defs>
          @for (y of gridYs; track y) {
            <line x1="40" x2="750" [attr.y1]="y" [attr.y2]="y" stroke="#eff4ff" stroke-dasharray="4 4" stroke-width="1.5" vector-effect="non-scaling-stroke" />
          }
          <line x1="40" x2="750" [attr.y1]="baseY" [attr.y2]="baseY" stroke="#d3e4fe" stroke-width="1.5" vector-effect="non-scaling-stroke" />
          @if (paths(); as p) {
            <path [attr.d]="p.grossArea" fill="url(#grossGrad)" />
            <path [attr.d]="p.gross" fill="none" stroke="#091426" stroke-width="2.5" stroke-linecap="round" vector-effect="non-scaling-stroke" />
            <path [attr.d]="p.netArea" fill="url(#netGrad)" />
            <path [attr.d]="p.net" fill="none" stroke="#006c4a" stroke-width="2.5" stroke-linecap="round" vector-effect="non-scaling-stroke" />
            @if (p.peakX !== null) {
              <line [attr.x1]="p.peakX" [attr.x2]="p.peakX" y1="20" [attr.y2]="baseY" stroke="#45474c" stroke-dasharray="4 4" stroke-width="1.5" vector-effect="non-scaling-stroke" />
            }
          }
        </svg>
        @if (peak(); as pk) {
          <div
            class="absolute top-[18%] z-10 w-52 -translate-x-1/2 rounded-lg bg-inverse-surface text-inverse-on-surface p-space-sm shadow-lg pointer-events-none"
            [style.left.%]="peakLeftPercent()"
          >
            <div class="font-label-code text-[10px] uppercase tracking-wider opacity-70">{{ peakLabel() }}</div>
            <div class="flex justify-between font-body-sm text-body-sm mt-1"><span>Gross:</span><span class="font-tabular-data">{{ pk.gross | money }}</span></div>
            <div class="flex justify-between font-body-sm text-body-sm"><span>Net:</span><span class="font-tabular-data text-secondary-fixed">{{ pk.net | money }}</span></div>
            @if (pk.channels; as c) {
              <div class="mt-1 pt-1 border-t border-white/10 flex justify-between font-label-code text-[10px] opacity-80">
                <span>Direct: {{ c.direct }}%</span><span>Paid: {{ c.paid }}%</span><span>Org: {{ c.organic }}%</span>
              </div>
            }
          </div>
        }
      </div>
    </div>
    <div class="flex justify-between pl-8 sm:pl-10 pt-space-xs font-label-code text-[11px] text-on-surface-variant">
      @for (l of xLabels(); track $index) {
        <span [class.font-semibold]="l.peak" [class.text-on-surface]="l.peak" [class.hidden]="l.hideOnMobile" [class.sm:inline]="l.hideOnMobile">{{ l.text }}</span>
      }
    </div>
  `,
})
export class RevenueChartComponent {
  readonly points = input.required<RevenuePoint[]>();
  readonly peakIndex = input<number | undefined>();

  protected readonly H = H;
  protected readonly baseY = Y_BASE;
  protected readonly gridYs = [20, 75, 130, 185];

  private readonly max = computed(() => {
    const m = Math.max(1, ...this.points().map((p) => p.gross));
    const step = Math.pow(10, Math.floor(Math.log10(m)));
    return Math.ceil(m / step / 4) * step * 4; // 4 even divisions
  });

  protected readonly ticks = computed(() => {
    const max = this.max();
    const fmt = (n: number) => (n === 0 ? '$0' : n >= 1000 ? `$${+(n / 1000).toFixed(1)}k` : `$${n}`);
    return [0, 1, 2, 3, 4].map((i) => ({ label: fmt((max / 4) * (4 - i)), topPercent: ((Y_TOP + i * 52.5) / H) * 100 }));
  });

  private xy(values: number[]): (readonly [number, number])[] {
    const max = this.max();
    const n = values.length;
    return values.map((v, i) => [X0 + (i * (X1 - X0)) / Math.max(1, n - 1), Y_BASE - (v / max) * (Y_BASE - Y_TOP)] as const);
  }

  protected readonly paths = computed(() => {
    const pts = this.points();
    if (pts.length < 2) return null;
    const g = this.xy(pts.map((p) => p.gross));
    const n = this.xy(pts.map((p) => p.net));
    const gl = smooth(g);
    const nl = smooth(n);
    const peakX = this.peakIndex() !== undefined ? g[this.peakIndex()!]?.[0] ?? null : null;
    return { gross: gl, net: nl, grossArea: `${gl} L ${X1} ${Y_BASE} L ${X0} ${Y_BASE} Z`, netArea: `${nl} L ${X1} ${Y_BASE} L ${X0} ${Y_BASE} Z`, peakX };
  });

  protected readonly peak = computed(() => (this.peakIndex() !== undefined ? this.points()[this.peakIndex()!] : undefined));
  protected readonly peakLeftPercent = computed(() => {
    const x = this.paths()?.peakX;
    return x === null || x === undefined ? 50 : Math.min(85, Math.max(15, ((x - 40) / 720) * 100));
  });
  protected peakLabel(): string {
    const p = this.peak();
    return p ? `${new Date(p.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} — Peak Day` : '';
  }

  protected readonly xLabels = computed(() => {
    const pts = this.points();
    if (!pts.length) return [];
    const idx = new Set<number>();
    const want = 7;
    for (let i = 0; i < want; i++) idx.add(Math.round((i * (pts.length - 1)) / (want - 1)));
    if (this.peakIndex() !== undefined) idx.add(this.peakIndex()!);
    return [...idx]
      .sort((a, b) => a - b)
      .map((i, k) => ({
        text: new Date(pts[i].date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + (i === this.peakIndex() ? ' (Peak)' : ''),
        peak: i === this.peakIndex(),
        hideOnMobile: k % 2 === 1 && i !== this.peakIndex(),
      }));
  });
}
