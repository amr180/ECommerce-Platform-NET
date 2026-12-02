import { OrderLine } from './orders';

export interface TrackingStage {
  key: string;
  label: string;
  timestampLabel: string;
  detail: string;
  state: 'done' | 'current' | 'upcoming';
  icon: string;
}

export interface TrackingEvent {
  occurredAtLabel: string;
  title: string;
  detail?: string;
}

export interface TrackingDetails {
  orderNumber: string;
  trackingId: string;
  priorityLabel?: string;
  placedAtLabel: string;
  warehouseLabel: string;
  lastUpdatedLabel: string;
  eta: { headline: string; window: string };
  carrier: { icon: string; title: string; trackingNumber: string };
  destination: { line1: string; line2: string };
  stageSummary: string;
  stages: TrackingStage[];
  events: TrackingEvent[];
  courier?: {
    name: string;
    initials: string;
    ratingLabel: string;
    vehicleLabel: string;
    stopsAheadLabel: string;
    distanceLabel: string;
    phone?: string;
    gpsLabel: string;
  };
  deliveryInstruction?: string;
  contents: {
    packageLabel: string;
    items: OrderLine[];
    subtotal: number;
    shippingLabel: string;
    tax: number;
    total: number;
    paidWithLabel: string;
  };
  warranty?: { title: string; serialLabel: string; description: string };
  upsell?: {
    productId: string;
    name: string;
    imageUrl?: string;
    price: number;
    compareAtPrice: number;
    badge: string;
    code: string;
    description: string;
  };
  alertPhone?: string;
}

export interface TrackingLookup {
  orderNumber: string;
  contact: string;
}

export interface AlertPreferences {
  phone: string;
  whatsapp: boolean;
}

