import { Page } from './common';

export type FulfillmentStatus =
  | 'pending'
  | 'ready_to_pack'
  | 'awaiting_carrier'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered'
  | 'on_hold'
  | 'returned'
  | 'cancelled';

export type OrderStatusFilter = 'all' | 'unfulfilled' | 'ready_to_ship' | 'in_transit' | 'hold' | 'returned';

export interface OrderLine {
  productId: string;
  slug: string;
  name: string;
  sku: string;
  imageUrl?: string;
  variantLabel?: string;
  options?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

/** One row of an order list. Shared by the admin console and the customer account. */
export interface OrderSummary {
  id: string;
  number: string;
  placedAt: string;
  status: FulfillmentStatus;
  statusLabel: string;
  priority: 'standard' | 'express';
  payment: { gatewayLabel: string; statusLabel: string; verified: boolean };
  risk?: { level: 'low' | 'medium' | 'high'; score?: number; label: string };
  customer: { id: string; name: string; email: string; avatarUrl?: string };
  itemCount: number;
  items: OrderLine[];
  destination: { city: string; region?: string; countryName: string; countryCode: string };
  carrier: { name: string; icon: string; trackingNumber?: string; trackingUrl?: string };
  total: number;
}

export interface OrdersSummary {
  pendingFulfillment: { count: number; note: string };
  expressPriority: { count: number; note: string };
  fraudReview: { count: number; note: string };
  readyToShip: { count: number; note: string };
  gatewaySyncedAt: string;
}

export interface OrdersQuery {
  q?: string;
  status?: OrderStatusFilter;
  page?: number;
  pageSize?: number;
}

export interface OrdersPage extends Page<OrderSummary> {
  counts: Record<OrderStatusFilter, number>;
}

export type OrderRowAction =
  | 'generate_label'
  | 'print_invoice'
  | 'hold'
  | 'reprint_label'
  | 'tax_invoice'
  | 'live_tracking'
  | 'download_slip'
  | 'fraud_dossier'
  | 'manual_override'
  | 'void_blacklist';

export interface LabelFormat {
  code: string;
  label: string;
}

export interface PrintStation {
  code: string;
  label: string;
}

export interface LabelOptions {
  formats: LabelFormat[];
  stations: PrintStation[];
}

export interface BatchLabelRequest {
  orderIds: string[];
  formatCode: string;
  stationCode: string;
}

export interface LabelQueueItem {
  orderId: string;
  orderNumber: string;
  carrierLabel: string;
  weightLabel: string;
}
