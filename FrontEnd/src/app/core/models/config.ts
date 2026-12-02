import { Highlight, NavLink } from './common';

/** Public store configuration: branding + site-wide content. Loaded once at startup (`GET /config`). */
export interface StoreConfig {
  storeName: string;
  legalName: string;
  tagline?: string;
  logoUrl?: string;
  currency: string;
  locale: string;
  supportedCurrencies: string[];
  defaultCountryCode: string;
  announcement?: { message: string; shortMessage?: string; couponCode?: string };
  utilityLinks: NavLink[];
  navigation: NavLink[];
  trustBar: Highlight[];
  assurances: Highlight[];
  paymentMethods: PaymentMethodCode[];
  footer: {
    description: string;
    ratingSummary?: { rating: number; text: string };
    guarantees: Highlight[];
    columns: { title: string; links: NavLink[] }[];
    newsletter?: { headline: string; description: string; note: string };
    legalLinks: NavLink[];
    copyright: string;
  };
}

export type PaymentMethodCode = 'card' | 'apple_pay' | 'paypal' | 'klarna';

/** Back-office environment information shown in the admin shell. `GET /admin/system/status` */
export interface AdminAlert {
  id: string;
  title: string;
  detail: string;
  route: string;
}

export interface SystemStatus {
  alerts: AdminAlert[];
  environmentLabel: string;
  nodeId: string;
  syncHealthPercent: number;
  cluster: { label: string; detail: string };
  timezone: string;
}
