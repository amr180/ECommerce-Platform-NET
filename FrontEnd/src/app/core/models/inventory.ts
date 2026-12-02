import { Page } from './common';

export type StockStateCode = 'optimal' | 'low' | 'out' | 'inbound';
export type InventoryStatusFilter = 'all' | 'in_stock' | 'low' | 'out' | 'restock_scheduled';

export interface InventorySummary {
  totalSkus: { value: number; changeLabel: string; hubsLabel: string; fillRateLabel: string };
  safetyBreach: { count: number; stockoutLabel: string };
  critical: { count: number; shareLabel: string; revenueImpacted: number };
  inTransit: { value: number; inboundLabel: string; nextArrivalLabel: string; reference: string };
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  imageUrl?: string;
  allocations: { hubId: string; hubName: string; units: number; label?: string }[];
  available: number;
  healthPercent: number;
  healthLabel: string;
  inboundLabel?: string;
  committed: number;
  committedLabel?: string;
  safetyMin: number;
  unitCost: number;
  msrp: number;
  marginPercent: number;
  state: { code: StockStateCode; label: string };
  actions: InventoryRowAction[];
}

export type InventoryRowAction =
  | 'adjust'
  | 'history'
  | 'reorder'
  | 'fast_reorder'
  | 'expedite_po'
  | 'track_manifest';

export interface InventoryQuery {
  q?: string;
  hubId?: string;
  classId?: string;
  status?: InventoryStatusFilter;
  page?: number;
  pageSize?: number;
}

export interface InventoryPage extends Page<InventoryItem> {
  counts: Record<InventoryStatusFilter, number>;
  hubs: { id: string; name: string }[];
  classes: { id: string; name: string }[];
  syncLabel: string;
}

export interface InventoryHub {
  id: string;
  name: string;
  region: string;
  saturationPercent: number;
  occupiedM3: number;
  capacityM3: number;
  note?: string;
}

export interface HubNetwork {
  targetMaxPercent: number;
  hubs: InventoryHub[];
  routingNote?: string;
}

export interface InboundShipment {
  id: string;
  reference: string;
  supplier: string;
  location: string;
  detail: string;
  status: 'unloading' | 'in_transit';
  statusLabel: string;
}

export interface InboundBoard {
  items: InboundShipment[];
  activeCount: number;
}

export interface StockAlert {
  id: string;
  name: string;
  icon: string;
  remaining: number;
  leadTimeLabel: string;
}

export interface StockAdjustRequest {
  hubId: string;
  newQuantity: number;
  reason: string;
}

export interface PurchaseOrderRequest {
  itemIds: string[];
  quantity?: number;
  expedite?: boolean;
}

export interface TransferRequest {
  itemIds: string[];
  fromHubId: string;
  toHubId: string;
  quantity: number;
}

export interface MovementEntry {
  id: string;
  occurredAt: string;
  hubName: string;
  delta: number;
  reason: string;
  actor: string;
}
