import { Address, PaymentCard } from './common';
import { PaymentMethodCode } from './config';

export interface CartItem {
  id: string;
  productId: string;
  slug: string;
  name: string;
  variantLabel?: string;
  imageUrl?: string;
  tag?: string;
  quantity: number;
  maxQuantity: number;
  unitPrice: number;
  compareAtUnitPrice?: number;
  lineTotal: number;
  availabilityNote: string;
  availabilityTone: 'good' | 'warning';
}

export interface ShippingMethod {
  code: string;
  name: string;
  description: string;
  carrierLabel: string;
  price: number;
  /** price after promotions (0 => FREE) */
  effectivePrice: number;
  icon?: string;
}

export interface Cart {
  id: string;
  items: CartItem[];
  itemCount: number;
  coupon?: { code: string; description: string; discountAmount: number };
  subtotal: number;
  discountTotal: number;
  shippingTotal: number;
  shippingListPrice: number;
  taxTotal: number;
  taxLabel: string;
  storeCreditApplied: number;
  total: number;
  savingsTotal: number;
  currency: string;
  reservedUntil?: string;
  stockNote?: { text: string; tone: 'good' | 'warning' };
  shippingMethods: ShippingMethod[];
  selectedShippingMethod?: string;
  deliveryEstimate?: string;
  installments?: { count: number; apr: string; schedule: { label: string; amount: number }[] };
  availablePaymentMethods: PaymentMethodCode[];
  savedAddresses: Address[];
  savedCards: PaymentCard[];
  shippingAddress?: Address;
  suggestion?: CartSuggestion;
  review?: { initials: string; rating: number; label: string; quote: string };
}

export interface CartSuggestion {
  productId: string;
  name: string;
  description: string;
  badge: string;
  price: number;
  imageUrl?: string;
  icon?: string;
}

export interface AddToCartRequest {
  productId: string;
  variantId?: string;
  quantity: number;
  bundleId?: string;
}

export interface PlaceOrderRequest {
  shippingAddress: Address;
  shippingMethodCode: string;
  payment: {
    method: PaymentMethodCode;
    /** opaque token produced by the payment gateway (see API.md → payments/tokenize) */
    token?: string;
    savePaymentMethod?: boolean;
    savedCardId?: string;
  };
}

export interface PlaceOrderResult {
  orderNumber: string;
  /** set when the gateway needs an off-site step (PayPal, 3-D Secure …) */
  redirectUrl?: string;
}

export interface CardTokenizeRequest {
  number: string;
  holderName: string;
  expiry: string;
  cvc: string;
}
