import { Address, PaymentCard } from './common';

export interface LoyaltyPerk {
  id: string;
  icon: string;
  label: string;
  costPoints: number;
  affordable: boolean;
}

export interface Warranty {
  id: string;
  productName: string;
  serialNumber: string;
  active: boolean;
  statusLabel: string;
}

export interface AccountProfile {
  id: string;
  name: string;
  initials: string;
  email: string;
  customerCode: string;
  verified: boolean;
  tierLabel: string;
  lifetimeSavings: { amount: number; changePercent?: number };
  totalOrders: number;
  club: { statusLabel: string; progressPercent: number; remainingLabel: string };
  loyalty: {
    points: number;
    creditValue: number;
    ringPercent: number;
    perks: LoyaltyPerk[];
  };
  warranties: Warranty[];
  defaultAddress?: Address;
  defaultCard?: PaymentCard;
}

export interface AccountOrderItem {
  slug: string;
  name: string;
  category: string;
  imageUrl?: string;
  options?: string;
  quantity: number;
  serialNumber?: string;
  warrantyLabel?: string;
  lineTotal: number;
}

export interface AccountOrder {
  id: string;
  number: string;
  placedAt: string;
  placedAtLabel: string;
  total: number;
  status: string;
  statusLabel: string;
  statusTone: 'active' | 'done' | 'pending';
  shipment?: {
    carrierLabel: string;
    etaLabel: string;
    trackingNumber: string;
  };
  items: AccountOrderItem[];
  footerNote: string;
  invoiceUrl?: string;
  can: { buyAgain: boolean; return: boolean; warrantyClaim: boolean; review: boolean; modify: boolean; support: boolean };
}

export interface AccountOrdersQuery {
  q?: string;
  period?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}

export interface AccountOrdersPage {
  items: AccountOrder[];
  total: number;
  page: number;
  pageSize: number;
  periods: { code: string; label: string }[];
  statuses: { code: string; label: string }[];
}

export interface RegisterWarrantyRequest {
  productId?: string;
  serialNumber: string;
}
