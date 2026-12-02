import { Delta } from './common';

export type AnalyticsRange = '7d' | '30d' | '90d' | 'ytd';

export interface DashboardOverview {
  range: AnalyticsRange;
  rangeLabel: string;
  comparedToLabel: string;
  revenue: { value: number; delta: Delta; sparkline: number[] };
  conversion: { rate: number; delta: Delta; desktopRate: number; mobileRate: number };
  aov: { value: number; delta: Delta; target?: number };
  backlog: { count: number; expeditedLabel: string };
  funnel: FunnelStep[];
  cartRecovery?: { title: string; detail: string; active: boolean };
}

export interface FunnelStep {
  key: string;
  label: string;
  icon: string;
  count: number;
  rateLabel?: string;
  /** 0-100, relative bar width */
  widthPercent: number;
}

export interface RevenuePoint {
  date: string;
  gross: number;
  net: number;
  fulfillmentCost: number;
  channels?: { direct: number; paid: number; organic: number };
}

export interface RevenueSeries {
  range: AnalyticsRange;
  title: string;
  subtitle: string;
  totals: { gross: number; net: number; netMarginPercent: number; fulfillmentCost: number };
  points: RevenuePoint[];
  peakIndex?: number;
}
