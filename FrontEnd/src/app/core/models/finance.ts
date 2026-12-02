import { Delta } from './common';

export type FinanceStatementType = 'pnl' | 'cashflow' | 'unit-economics';

export interface FinanceQuery {
  period?: string;
  compareTo?: string;
  currency?: string;
}

export interface FinancePeriod {
  code: string;
  label: string;
  compareLabel: string;
}

export interface FinanceOverview {
  currency: string;
  period: string;
  periods: FinancePeriod[];
  periodLabel: string;
  compareLabel: string;
  complianceLabel: string;
  ledgerMode: string;
  kpis: {
    netProfit: { value: number; delta: Delta; marginPercent: number; targetPercent: number };
    gmv: { value: number; delta: Delta; orders: number; aov: number };
    opex: { value: number; delta: Delta; monthlyBurn: number; runwayLabel: string };
    payouts: { value: number; cadenceLabel: string; escrowHold: number; reconciledPercent: number };
  };
  closing: {
    signedLabel: string;
    detail: string;
    nextHardCloseLabel: string;
  };
}

export interface StatementLine {
  key: string;
  label: string;
  kind: 'section' | 'line' | 'subtotal' | 'total';
  prior?: number;
  current?: number;
  variance?: number;
  variancePercent?: number;
  percentOfRevenue?: number;
  /** true when the variance is good for the business (revenue up, cost down) */
  favorable?: boolean;
}

export interface Statement {
  type: FinanceStatementType;
  title: string;
  periodLabel: string;
  unitLabel: string;
  lines: StatementLine[];
  auditHash?: string;
}

export interface TrajectoryPoint {
  label: string;
  revenue: number;
  opex: number;
}

export interface Trajectory {
  points: TrajectoryPoint[];
  legend: { revenue: string; opex: string };
}

export interface TreasuryAccount {
  id: string;
  icon: string;
  name: string;
  detail: string;
  balance: number;
  caption: string;
}

export interface Treasury {
  liveLabel: string;
  accounts: TreasuryAccount[];
  combined: number;
}

export interface ReconciliationRow {
  id: string;
  gateway: string;
  batchId: string;
  grossVolume: number;
  feeAmount: number;
  feePercent: number;
  chargebackHold: number;
  netDisbursed: number;
  status: 'reconciled' | 'pending_post' | 'mismatch';
  statusLabel: string;
}

export interface Reconciliation {
  liveLabel: string;
  rows: ReconciliationRow[];
}

export interface TaxLiability {
  periodLabel: string;
  provisionLabel: string;
  items: {
    region: string;
    name: string;
    amount: number;
    currency: string;
    detail: string;
    statusLabel: string;
    progressPercent: number;
  }[];
}
