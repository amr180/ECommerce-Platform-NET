import { Delta, Page } from './common';

export type CustomerSegmentCode = 'all' | 'vip' | 'repeat' | 'churn_risk' | 'new';

export interface CustomersSummary {
  active: { value: number; delta: Delta; windowLabel: string; verifiedLabel: string };
  lifetimeValue: { value: number; delta: Delta; cohortLabel: string; ordersPerYearLabel: string };
  churnRisk: { percent: number; delta: Delta; thresholdLabel: string; flaggedLabel: string };
  vipShare: { percent: number; delta: Delta; contributionLabel: string; gmvShareLabel: string };
  segments: { code: CustomerSegmentCode; label: string; count: number }[];
}

export interface CrmCustomer {
  id: string;
  code: string;
  name: string;
  email: string;
  verified: boolean;
  avatarUrl?: string;
  segment: { code: string; label: string; tone: 'vip' | 'regular' | 'risk'; icon?: string };
  orders: number;
  lifetimeSpend: number;
  aov: number;
  gateway: { icon: string; label: string };
  lastActiveAt: string;
}

export interface CustomersQuery {
  segment?: CustomerSegmentCode;
  q?: string;
  sort?: 'gmv_desc' | 'recent_orders' | 'aov_desc' | 'churn_desc';
  page?: number;
  pageSize?: number;
}

export type CustomersPage = Page<CrmCustomer>;

export interface CustomerProfile {
  id: string;
  code: string;
  name: string;
  email: string;
  verified: boolean;
  avatarUrl?: string;
  tier: { label: string; tone: 'vip' | 'regular' | 'risk' };
  ordersCount: number;
  lifetimeSpend: number;
  rfm: {
    scoreLabel: string;
    recency: { value: string; grade: number };
    frequency: { value: string; grade: number };
    monetary: { value: string; grade: number };
  };
  recentOrders: {
    number: string;
    total: number;
    summary: string;
    status: string;
    icon: string;
    placedAtLabel: string;
    fulfilledBy?: string;
  }[];
  tickets: {
    id: string;
    subject: string;
    status: string;
    quote?: string;
    agent: string;
    responseTime: string;
  }[];
  csatPercent?: number;
  manager?: { role: string; name: string; tierLabel: string };
}

export interface StoreCreditRequest {
  amount: number;
  reason?: string;
}

export interface CustomerEmailRequest {
  subject: string;
  body: string;
}

export interface CreateCustomerRequest {
  name: string;
  email: string;
}
