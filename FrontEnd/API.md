# ApexStore — Proposed REST API (v1)

This document is the contract between the Angular app in this repository and the backend (planned: **ASP.NET Core**).
It was derived screen by screen from the 11 Stitch designs, and it is kept in sync with the code: every endpoint below
is called from `src/app/core/api/**` (and `AuthService` for `/auth/*`), every payload type is defined in `src/app/core/models/**`
and reproduced in the appendix. **The front-end ships with no mock data** — until this API exists, screens show their
loading / empty / error states.

## 1. Conventions

| Topic | Rule |
|---|---|
| Base URL | `/api/v1` (relative). In development `proxy.conf.json` forwards it to `http://localhost:5000`; in production a reverse proxy does the same. No host is hard-coded anywhere in the Angular code. |
| Format | JSON, `camelCase`, UTF-8. Dates are ISO-8601 UTC strings. Money is a plain number in the store currency (`StoreConfig.currency`); the UI formats it with `Intl`. |
| Auth | **Cookie session** (`HttpOnly`, `Secure`, `SameSite=Lax`). No token is ever exposed to JavaScript. `POST /auth/login?area=admin|customer` rejects a user of the other area. Roles: `customer`, `admin` (admin accounts carry `permissions[]` and a `roleLabel`, e.g. "Lead Ops"). |
| CSRF | Double-submit cookie: the API sets `XSRF-TOKEN`; Angular echoes it in `X-XSRF-TOKEN` on every non-GET request (already configured). |
| Areas | `/store/**` → public or customer session. `/admin/**` → admin session only (`401` anonymous, `403` customer). `/auth/**` and `/config` → both. |
| Errors | RFC 7807 `application/problem+json`: `{ "status": 422, "title": "…", "detail": "readable message", "errors": { "field": ["msg"] } }`. The UI shows `detail` (or the first field error) in a toast. Use `401` expired session, `403`, `404`, `409` (stock / state conflict), `422` (validation). |
| Lists | Query `page` (1-based) + `pageSize`; response `{ items, total, page, pageSize }` plus endpoint specific extras (counts, facets…). Filters live in the Angular URL, so every list screen is deep-linkable. |
| Empty responses | `204 No Content` for commands. Commands that change a screen's totals (cart) return the **whole updated resource** so the UI never recomputes prices. |
| Files | Exports and PDFs are plain `GET` links opened by the browser (`Content-Disposition: attachment`). |
| Idempotency | `PUT`/`DELETE` are idempotent; `POST /store/checkout` should accept an `Idempotency-Key` header. |
| Caching | `GET /config` and `GET /store/faqs` can be cached (`ETag`); everything under `/admin` is `no-store`. |

## 2. How the two areas share data

The Angular app has two lazy-loaded areas (`src/app/admin`, `src/app/storefront`) that never import each other. They only
share `core/` (models, API services, session, config). The *data* is linked through the same entities on the server:

| Customer action (storefront) | Effect seen in the admin console |
|---|---|
| `POST /store/checkout` creates an **Order** | appears in `GET /admin/orders` (+ KPI counters, dashboard "Live Orders Feed", revenue chart, funnel) |
| Checkout reserves / decrements **stock** | `GET /admin/inventory/items` (available, committed), depletion warnings, hub saturation |
| First order / registration creates a **Customer** | `GET /admin/customers` (segments, RFM, LTV) and the 360° profile |
| Captured payments produce **settlement batches** | `GET /admin/finance/reconciliation`, P&L, treasury, tax liability |
| Admin marks an order *ready / label created / in transit* | `GET /store/orders/{n}/tracking` stages & ETA, `GET /store/account/orders` status |
| Admin changes gateways / carriers / tax profile (`PATCH /admin/settings`) | available payment methods and shipping tiers in `GET /store/cart`, `GET /config` |
| Admin edits store content (branding, announcement, trust bar, footer) | `GET /config` — used by both shells |

## 3. Screen → endpoints map

| Screen (route) | Endpoints |
|---|---|
| Storefront home `/` | `/config`, `/store/home/hero`, `/store/deals`, `/store/products`, `/store/reviews/featured`, `/store/faqs`, `/store/activity/recent-purchases`, `/store/wishlist`, `/store/cart` |
| Product `/products/:slug` | `/store/products/{slug}`, `/store/products/{slug}/reviews`, `/store/cart/items` |
| Cart & checkout `/cart` | `/store/cart/**`, `/store/payments/tokenize`, `/store/checkout`, `/store/account/addresses` (via cart) |
| Tracking `/orders/:number/tracking` | `/store/orders/{n}/tracking` (+ alerts, instructions, notes, delay, address change, upsell, invoice) |
| Account `/account/**` | `/store/account`, `/store/account/orders`, `/addresses`, `/payment-methods`, `/warranties`, `/loyalty/redeem`, `/store/wishlist/products` |
| Admin dashboard `/admin/dashboard` | `/admin/analytics/*`, `/admin/orders`, `/admin/inventory/alerts`, `/admin/inventory/hubs`, `/admin/system/status` |
| Admin orders `/admin/orders` | `/admin/orders/**` |
| Admin inventory `/admin/inventory` | `/admin/inventory/**` |
| Admin customers `/admin/customers` | `/admin/customers/**` |
| Admin finance `/admin/finance` | `/admin/finance/**` |
| Admin settings `/admin/settings` | `/admin/settings/**`, `/admin/team/**`, `/admin/webhooks`, `/admin/api-tokens/**` |

## 4. Endpoints


### Auth & configuration

_Used by both areas._

| Method | Path | Purpose | Request | Response |
|---|---|---|---|---|
| `POST` | `/auth/login` | Sign in. `?area=admin|customer` makes the API reject accounts of the wrong area. | `LoginRequest` | `SessionUser` + `Set-Cookie` (HttpOnly session) |
| `POST` | `/auth/register` | Create a customer account and sign in. | `RegisterRequest` | `SessionUser` |
| `GET` | `/auth/me` | Current session (called once at app start). `401` when signed out. | – | `SessionUser` |
| `POST` | `/auth/logout` | Destroy the session cookie. | – | `204` |
| `GET` | `/config` | Public store configuration: branding, currency, navigation, trust bar, footer copy, enabled payment methods. Cached by the client for the whole session. | – | `StoreConfig` |

### Storefront · Catalog & content

_Public — no session needed._

| Method | Path | Purpose | Request | Response |
|---|---|---|---|---|
| `GET` | `/store/products` | Product list with facets. Query: `q`, `categories[]` (repeat), `maxPrice`, `inStockOnly`, `minRating`, `sort=featured|price-asc|price-desc|scarcity`, `collection=best-sellers|flash-deals`, `page`, `pageSize`. | `ProductQuery` | `ProductListResult` |
| `GET` | `/store/products/{slug}` | Full product page content (gallery, variants, bundle, policies, feature section, social proof…). | – | `ProductDetail` |
| `GET` | `/store/home/hero` | Editorial hero of the home page (featured product + copy + promo end time). | – | `HomeHero` |
| `GET` | `/store/deals` | Flash-deal block: next batch time and discounted products with claimed %. | – | `DealsBlock` |
| `GET` | `/store/reviews/featured` | Testimonials shown on the home page. | – | `Review[]` |
| `GET` | `/store/products/{slug}/reviews` | Review summary (average, breakdown) + a page of reviews. Query: `page`. | – | `ReviewSummary` |
| `POST` | `/store/products/{slug}/reviews` | Submit a review (customer session). Only verified buyers are flagged `verified`. | `{ rating, title?, body, orderNumber? }` | `204` |
| `GET` | `/store/faqs` | FAQ entries. | – | `FaqItem[]` |
| `GET` | `/store/activity/recent-purchases` | Anonymised real purchases of the last hours (social-proof toast). Empty array hides the toast. | – | `RecentPurchase[]` |
| `POST` | `/store/newsletter` | Newsletter signup. | `{ email }` | `204` |

### Storefront · Wishlist

_Customer session._

| Method | Path | Purpose | Request | Response |
|---|---|---|---|---|
| `GET` | `/store/wishlist` | Product ids in the signed-in customer's wishlist (header counter + heart state). | – | `string[]` |
| `GET` | `/store/wishlist/products` | Wishlist as product cards. | – | `ProductSummary[]` |
| `PUT` | `/store/wishlist/{productId}` | Add (idempotent). | – | `204` |
| `DELETE` | `/store/wishlist/{productId}` | Remove. | – | `204` |

### Storefront · Cart & checkout

_Guest or customer (cart cookie / session)._

| Method | Path | Purpose | Request | Response |
|---|---|---|---|---|
| `GET` | `/store/cart` | Current cart (guest carts are tracked by an HttpOnly `cart` cookie; merged into the customer cart on login). Includes totals, shipping methods, saved addresses/cards, installments. | – | `Cart` |
| `POST` | `/store/cart/items` | Add an item. `bundleId` adds the product's bundle at its bundle price. | `AddToCartRequest` | `Cart` |
| `PATCH` | `/store/cart/items/{itemId}` | Change quantity (validated against stock → `409` when exceeded). | `{ quantity }` | `Cart` |
| `DELETE` | `/store/cart/items/{itemId}` | Remove a line. | – | `Cart` |
| `PUT` | `/store/cart/coupon` | Apply a coupon (`422` with a readable `detail` when invalid). | `{ code }` | `Cart` |
| `DELETE` | `/store/cart/coupon` | Remove the coupon. | – | `Cart` |
| `PUT` | `/store/cart/shipping-address` | Set the destination; tax and shipping prices are recomputed. | `Address` | `Cart` |
| `PUT` | `/store/cart/shipping-method` | Select a fulfilment tier (`ShippingMethod.code`). | `{ code }` | `Cart` |
| `POST` | `/store/cart/store-credit` | Apply the customer's store credit to the cart. | – | `Cart` |
| `POST` | `/store/payments/tokenize` | Exchanges card fields for an opaque gateway token (server-side proxy to the gateway). **Production note:** prefer the gateway's hosted fields so card data never touches your server (PCI SAQ-A). | `CardTokenizeRequest` | `{ token }` |
| `POST` | `/store/checkout` | Create the order from the cart and capture/authorise payment. `redirectUrl` is returned when the gateway needs an off-site step (PayPal, 3-D Secure). | `PlaceOrderRequest` | `PlaceOrderResult` |

### Storefront · Order tracking

_Owner session, or guest with `contact`._

| Method | Path | Purpose | Request | Response |
|---|---|---|---|---|
| `GET` | `/store/orders/{orderNumber}/tracking` | Live tracking. The owner is identified by the session; guests must pass `?contact=` (email or phone on the order) → `404` otherwise. | – | `TrackingDetails` |
| `PUT` | `/store/orders/{orderNumber}/alerts` | SMS / WhatsApp alert preferences. | `AlertPreferences` | `204` |
| `PUT` | `/store/orders/{orderNumber}/delivery-instructions` | Set the courier instruction. | `{ instruction }` | `204` |
| `POST` | `/store/orders/{orderNumber}/courier-notes` | Send a note to the courier. | `{ note }` | `204` |
| `POST` | `/store/orders/{orderNumber}/address-change-requests` | Request a new drop address / date. | `{ requestedAddress }` | `204` |
| `POST` | `/store/orders/{orderNumber}/delay-reports` | Report a delivery delay (opens a ticket). | `{ details }` | `204` |
| `POST` | `/store/orders/{orderNumber}/upsell` | Accept the one-click upgrade shown on the tracking page. | – | `204` |
| `GET` | `/store/orders/{orderNumber}/invoice` | PDF invoice (browser navigation, not XHR). | – | `application/pdf` |

### Storefront · Customer account

_Customer session._

| Method | Path | Purpose | Request | Response |
|---|---|---|---|---|
| `GET` | `/store/account` | Profile, tier, loyalty, warranties, default address/card. | – | `AccountProfile` |
| `GET` | `/store/account/orders` | Order history. Query: `q`, `period`, `status`, `page`, `pageSize`. Response includes the available period/status filters. | `AccountOrdersQuery` | `AccountOrdersPage` |
| `POST` | `/store/account/orders/{orderNumber}/buy-again` | Adds all items of the order to the cart. | – | `204` |
| `POST` | `/store/account/orders/{orderNumber}/returns` | Start a return (emails the prepaid label). | `{ reason }` | `204` |
| `POST` | `/store/account/orders/{orderNumber}/warranty-claims` | Open a warranty claim. | `{ description }` | `204` |
| `POST` | `/store/account/orders/{orderNumber}/cancel` | Cancel while still allowed (`AccountOrder.can.modify`). | – | `204` |
| `POST` | `/store/support/tickets` | Create a support ticket for an order. | `{ orderNumber, message }` | `204` |
| `GET` | `/store/account/addresses` | Saved addresses. | – | `Address[]` |
| `POST` | `/store/account/addresses` | Create an address. | `Address` | `Address` |
| `PUT` | `/store/account/addresses/{id}` | Update an address. | `Address` | `Address` |
| `DELETE` | `/store/account/addresses/{id}` | Delete an address. | – | `204` |
| `GET` | `/store/account/payment-methods` | Saved cards (brand, last4, expiry only). | – | `PaymentCard[]` |
| `PUT` | `/store/account/payment-methods/{id}/default` | Make default. | – | `204` |
| `DELETE` | `/store/account/payment-methods/{id}` | Remove a saved card. | – | `204` |
| `GET` | `/store/account/warranties` | Registered products. | – | `Warranty[]` |
| `POST` | `/store/account/warranties` | Register a serial number. | `RegisterWarrantyRequest` | `Warranty` |
| `POST` | `/store/account/loyalty/redeem` | Redeem a perk with points. | `{ perkId }` | `204` |

### Admin · System

_Admin session._

| Method | Path | Purpose | Request | Response |
|---|---|---|---|---|
| `GET` | `/admin/system/status` | Environment label, node id, sync health, cluster banner, timezone and the alerts shown by the bell. | – | `SystemStatus` |

### Admin · Analytics (dashboard)

| Method | Path | Purpose | Request | Response |
|---|---|---|---|---|
| `GET` | `/admin/analytics/overview` | Dashboard KPIs + funnel. Query: `range=7d|30d|90d|ytd`. | – | `DashboardOverview` |
| `GET` | `/admin/analytics/revenue` | Revenue/net/fulfilment series for the chart. Query: `range`. | – | `RevenueSeries` |
| `GET` | `/admin/analytics/export` | CSV export. Query: `range`, `format=csv`. | – | `text/csv` |

### Admin · Orders & fulfilment

| Method | Path | Purpose | Request | Response |
|---|---|---|---|---|
| `GET` | `/admin/orders/summary` | Four KPI cards + gateway sync time. | – | `OrdersSummary` |
| `GET` | `/admin/orders` | Orders list. Query: `q`, `status=all|unfulfilled|ready_to_ship|in_transit|hold|returned`, `page`, `pageSize`. Response carries the per-status `counts`. | `OrdersQuery` | `OrdersPage` |
| `GET` | `/admin/orders/label-options` | Label formats and print stations for the batch dispatcher. | – | `LabelOptions` |
| `GET` | `/admin/orders/{orderId}/label-preview` | Row for the print queue (carrier + weight). | – | `LabelQueueItem` |
| `POST` | `/admin/orders/{orderId}/label` | Purchase a shipping label. | – | `LabelQueueItem` |
| `POST` | `/admin/orders/labels/batch` | Render and send the queued labels to a station. May return a `downloadUrl`. | `BatchLabelRequest` | `{ downloadUrl? }` |
| `POST` | `/admin/orders/{orderId}/hold` | Put on hold / cancel fulfilment. | `{ reason? }` | `204` |
| `POST` | `/admin/orders/{orderId}/release` | Manual override of a fraud hold. | – | `204` |
| `POST` | `/admin/orders/{orderId}/void` | Void the order and blacklist the customer. | – | `204` |
| `GET` | `/admin/orders/{orderId}/invoice` | Invoice / tax invoice / packing slip PDF. | – | `application/pdf` |
| `GET` | `/admin/orders/{orderId}/fraud-dossier` | Risk dossier document. | – | `application/pdf` |
| `GET` | `/admin/orders/export` | CSV export of the current filter. | – | `text/csv` |

### Admin · Inventory & warehousing

| Method | Path | Purpose | Request | Response |
|---|---|---|---|---|
| `GET` | `/admin/inventory/summary` | Four KPI cards. | – | `InventorySummary` |
| `GET` | `/admin/inventory/items` | SKU ledger. Query: `q`, `hubId`, `classId`, `status=all|in_stock|low|out|restock_scheduled`, `page`, `pageSize`. Response includes counts, hub and class filters. | `InventoryQuery` | `InventoryPage` |
| `GET` | `/admin/inventory/hubs` | Distribution network saturation. | – | `HubNetwork` |
| `GET` | `/admin/inventory/inbound` | Dock manifests. | – | `InboundBoard` |
| `GET` | `/admin/inventory/alerts` | Depletion warnings. Query: `limit`. | – | `StockAlert[]` |
| `GET` | `/admin/inventory/items/{itemId}/movements` | Warehouse movement history. | – | `MovementEntry[]` |
| `POST` | `/admin/inventory/items/{itemId}/adjust` | Quick count adjustment (writes a movement). | `StockAdjustRequest` | `204` |
| `POST` | `/admin/inventory/purchase-orders` | Create a PO for several SKUs (`expedite` flag). | `PurchaseOrderRequest` | `{ reference }` |
| `POST` | `/admin/inventory/transfers` | Inter-hub transfer. | `TransferRequest` | `204` |
| `POST` | `/admin/inventory/items/safety-min` | Bulk change of the safety stock threshold. | `{ itemIds, safetyMin }` | `204` |
| `POST` | `/admin/inventory/import` | Bulk CSV import (`multipart/form-data`, field `file`). | `file` | `{ imported }` |
| `GET` | `/admin/inventory/export` | Ledger export (xlsx). | – | `file` |

### Admin · Customers (CRM)

| Method | Path | Purpose | Request | Response |
|---|---|---|---|---|
| `GET` | `/admin/customers/summary` | Four KPI cards + segment counts. | – | `CustomersSummary` |
| `GET` | `/admin/customers` | CRM directory. Query: `segment=all|vip|repeat|churn_risk|new`, `q`, `sort=gmv_desc|recent_orders|aov_desc|churn_desc`, `page`, `pageSize`. | `CustomersQuery` | `CustomersPage` |
| `GET` | `/admin/customers/{id}` | 360° profile (RFM, recent orders, tickets, manager). | – | `CustomerProfile` |
| `POST` | `/admin/customers` | Create a customer. | `CreateCustomerRequest` | `CustomerProfile` |
| `POST` | `/admin/customers/{id}/store-credit` | Issue store credit. | `StoreCreditRequest` | `204` |
| `POST` | `/admin/customers/{id}/emails` | Send a direct email. | `CustomerEmailRequest` | `204` |
| `POST` | `/admin/customers/{id}/tier-upgrade` | Move to the next loyalty tier. | – | `CustomerProfile` |
| `GET` | `/admin/customers/export` | CSV export. | – | `text/csv` |

### Admin · Finance & accounting

| Method | Path | Purpose | Request | Response |
|---|---|---|---|---|
| `GET` | `/admin/finance/overview` | Header data + 4 KPIs + closing banner. Query (all finance calls): `period`, `currency`. | `FinanceQuery` | `FinanceOverview` |
| `GET` | `/admin/finance/statements/{type}` | `type = pnl | cashflow | unit-economics`; same row model for all. | `FinanceQuery` | `Statement` |
| `GET` | `/admin/finance/trajectory` | Revenue vs OPEX series. | `FinanceQuery` | `Trajectory` |
| `GET` | `/admin/finance/treasury` | Liquidity accounts. | `FinanceQuery` | `Treasury` |
| `GET` | `/admin/finance/reconciliation` | Gateway settlement batches. | `FinanceQuery` | `Reconciliation` |
| `GET` | `/admin/finance/tax-liability` | Tax remittances per jurisdiction. | `FinanceQuery` | `TaxLiability` |
| `POST` | `/admin/finance/reconciliation/auto-match` | Run auto-matching of pending batches. | – | `204` |
| `POST` | `/admin/finance/closing-runs` | Schedule a closing run for the period. | `FinanceQuery` | `204` |
| `POST` | `/admin/finance/period-locks` | Lock the period. | `FinanceQuery` | `204` |
| `GET` | `/admin/finance/export` | `format=csv` or `format=audit-package`. | `FinanceQuery` | `file` |

### Admin · Settings & integrations

| Method | Path | Purpose | Request | Response |
|---|---|---|---|---|
| `GET` | `/admin/settings/overview` | Four KPI cards. | – | `SettingsOverview` |
| `GET` | `/admin/settings/payments` | Gateways, wallets, payout rules, latency. | – | `PaymentSettings` |
| `GET` | `/admin/settings/shipping` | Carriers and dispatch rules. | – | `ShippingSettings` |
| `GET` | `/admin/settings/taxes` | Nexus table and merchant tax profile. | – | `TaxSettings` |
| `GET` | `/admin/team` | Team members. | – | `TeamMember[]` |
| `GET` | `/admin/settings/developer` | Webhooks, API tokens (masked) and rate limits. | – | `DeveloperSettings` |
| `PATCH` | `/admin/settings` | "Save & Deploy Changes" — one atomic patch for everything edited on the screen. | `SettingsPatch` | `204` |
| `POST` | `/admin/settings/taxes/nexus` | Register a tax jurisdiction. | `NexusRequest` | `204` |
| `POST` | `/admin/team/invitations` | Invite a member. | `InviteMemberRequest` | `TeamMember` |
| `POST` | `/admin/webhooks` | Register a webhook endpoint. | `RegisterWebhookRequest` | `WebhookEndpoint` |
| `DELETE` | `/admin/api-tokens/{id}` | Revoke a token. | – | `204` |

> **112 endpoints** — every one is called by the Angular code in `src/app/core/api` (and `AuthService` for `/auth/*`).


---

## Appendix — DTO contracts (TypeScript)

These are the exact interfaces used by the Angular app (`src/app/core/models/*.ts`). A .NET backend should expose the same JSON shapes (camelCase, ISO-8601 dates, money as numbers in the store currency).


### `account.ts`

```ts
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
```

### `analytics.ts`

```ts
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
```

### `auth.ts`

```ts
export type UserRole = 'customer' | 'admin';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  /** Human readable role, e.g. "Lead Ops" */
  roleLabel?: string;
  avatarUrl?: string;
  permissions: string[];
}

export interface LoginRequest {
  email: string;
  password: string;
  remember?: boolean;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}
```

### `cart.ts`

```ts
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
```

### `catalog.ts`

```ts
export interface Category {
  id: string;
  slug: string;
  name: string;
  productCount: number;
}

export interface ProductVariant {
  id: string;
  name: string;
  colorHex?: string;
  stockQty: number;
  stockLabel?: string;
  imageUrl?: string;
}

export interface ProductAttribute {
  label: string;
  value: string;
}

export interface ProductSummary {
  id: string;
  slug: string;
  sku: string;
  name: string;
  imageUrl?: string;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  stockQty: number;
  /** e.g. "Only 3 left!" */
  stockLabel: string;
  stockTone: 'critical' | 'good' | 'neutral';
  inStock: boolean;
  badge?: string;
  category: { slug: string; name: string };
  variants: ProductVariant[];
  attributes: ProductAttribute[];
}

export type ProductSort = 'featured' | 'price-asc' | 'price-desc' | 'scarcity';

export interface ProductQuery {
  q?: string;
  categories?: string[];
  maxPrice?: number;
  inStockOnly?: boolean;
  minRating?: number;
  sort?: ProductSort;
  collection?: 'best-sellers' | 'flash-deals';
  page?: number;
  pageSize?: number;
}

export interface ProductListResult extends Page<ProductSummary> {
  facets: {
    categories: { slug: string; name: string; count: number }[];
    priceRange: { min: number; max: number };
    ratings: { minRating: number; count: number }[];
  };
  fulfillmentNote?: { title: string; text: string };
}

export interface HomeHero {
  eyebrow: string;
  headline: string;
  description: string;
  product: ProductSummary;
  rating: number;
  ratingText: string;
  promoEndsAt?: string;
  ctaLabel: string;
  secondaryCtaLabel?: string;
  assurances: { icon: string; text: string }[];
  stockBadge?: string;
  callout?: { icon: string; title: string; subtitle: string; tag: string };
}

export interface DealItem {
  product: ProductSummary;
  discountPercent: number;
  claimedPercent: number;
  claimedLabel: string;
  unitsLabel: string;
}

export interface DealsBlock {
  title: string;
  badge: string;
  nextBatchAt?: string;
  items: DealItem[];
}

export interface Review {
  id: string;
  rating: number;
  title?: string;
  body: string;
  authorName: string;
  authorRole?: string;
  variantName?: string;
  verified: boolean;
  createdAt: string;
}

export interface ReviewSummary {
  average: number;
  total: number;
  satisfactionPercent: number;
  breakdown: { stars: number; percent: number }[];
  items: Review[];
}

export interface ProductFeature {
  icon: string;
  title: string;
  description: string;
  metrics?: { value: string; label: string }[];
  footnote?: { icon?: string; text: string };
}

export interface ProductDetail extends ProductSummary {
  tagline: string;
  breadcrumb: { label: string; route?: string; queryParams?: Record<string, string> }[];
  gallery: { url: string; label: string }[];
  badges: { icon: string; label: string; tone: 'primary' | 'secondary' }[];
  recommendPercent?: number;
  viewersNow?: number;
  socialProof?: { headline: string; subline: string; initials: string[] };
  demandNotice?: { title: string; dispatchCutoffAt?: string };
  bundle?: { id: string; title: string; description: string; extraPrice: number; individualPrice: number; savePercent: number };
  policies: { icon: string; title: string; body: string }[];
  featureSection: { eyebrow: string; title: string; intro: string; items: ProductFeature[] };
  expressWallets: string[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface RecentPurchase {
  buyerLabel: string;
  productName: string;
  productSlug: string;
  imageUrl?: string;
  occurredAt: string;
}
```

### `common.ts`

```ts
/** Generic paged response used by every list endpoint. */
export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PageQuery {
  page?: number;
  pageSize?: number;
  sort?: string;
  q?: string;
}

/** Signed change versus a comparison period. `trend` says whether the change is good/bad for the business. */
export interface Delta {
  value: number;
  unit: 'percent' | 'currency' | 'points' | 'number';
  trend: 'positive' | 'negative' | 'neutral';
  /** e.g. "vs prev 30d" */
  comparedTo?: string;
  /** optional second figure, e.g. the % next to a currency delta */
  secondaryPercent?: number;
}

export interface Highlight {
  icon: string;
  title: string;
  subtitle: string;
}

export interface NavLink {
  label: string;
  route: string;
  queryParams?: Record<string, string>;
  highlight?: boolean;
  icon?: string;
}

export interface Address {
  id?: string;
  label?: string;
  firstName: string;
  lastName: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  countryCode: string;
  isDefault?: boolean;
}

export interface PaymentCard {
  id: string;
  brand: string;
  last4: string;
  expiry: string;
  isDefault: boolean;
}

/** RFC 7807 problem details (what ASP.NET Core returns for errors). */
export interface ApiError {
  status: number;
  title: string;
  detail?: string;
  errors?: Record<string, string[]>;
}
```

### `config.ts`

```ts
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
```

### `customers.ts`

```ts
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
```

### `finance.ts`

```ts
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
```

### `inventory.ts`

```ts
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
```

### `orders.ts`

```ts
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
```

### `settings.ts`

```ts
export interface SettingsOverview {
  webhookIngress: { percent: number; label: string; detail: string };
  gatewayEndpoints: { label: string; status: string; detail: string };
  taxEngine: { label: string; scope: string; detail: string };
  accessPolicy: { percent: number; status: string; detail: string };
  clusterLabel: string;
}

export interface GatewayFact {
  label: string;
  value: string;
}

export interface PaymentGateway {
  id: string;
  initials: string;
  name: string;
  badge: string;
  description: string;
  enabled: boolean;
  liveMode: boolean;
  facts: GatewayFact[];
  tags: string[];
  footerNote?: string;
  actionLabel: string;
}

export interface WalletIntegration {
  id: string;
  icon?: string;
  initials?: string;
  name: string;
  enabled: boolean;
  description: string;
  tags: string[];
}

export interface PayoutRule {
  id: string;
  label: string;
  percent: number;
}

export interface PaymentSettings {
  gateways: PaymentGateway[];
  wallets: WalletIntegration[];
  payoutRules: PayoutRule[];
  payoutDescription: string;
  safetyLock: string;
  latency: { points: number[]; averageLabel: string; uptimeLabel: string };
}

export interface Carrier {
  id: string;
  initials: string;
  name: string;
  badge: string;
  description: string;
  enabled: boolean;
  facts: GatewayFact[];
  footerNote?: string;
  actionLabel?: string;
}

export interface DispatchRule {
  id: string;
  title: string;
  tag: string;
  description: string;
}

export interface ShippingSettings {
  carriers: Carrier[];
  dispatchRules: DispatchRule[];
}

export interface TaxNexus {
  id: string;
  jurisdiction: string;
  status: string;
  rate: string;
  filing: string;
}

export interface TaxProfile {
  companyName: string;
  taxId: string;
  autoInvoicing: boolean;
}

export interface TaxSettings {
  nexus: TaxNexus[];
  profile: TaxProfile;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  roleLabel: string;
  twoFactor: string;
  lastSeenLabel: string;
}

export interface WebhookEndpoint {
  id: string;
  method: string;
  url: string;
  deliverabilityLabel: string;
  triggers: string[];
  signature: string;
}

export interface ApiToken {
  id: string;
  name: string;
  maskedValue: string;
}

export interface RateLimitGauge {
  id: string;
  label: string;
  usageLabel: string;
  percent: number;
  note: string;
}

export interface DeveloperSettings {
  webhooks: WebhookEndpoint[];
  tokens: ApiToken[];
  rateLimits: RateLimitGauge[];
}

/** Draft patch sent by "Save & Deploy Changes". */
export interface SettingsPatch {
  gateways?: Record<string, { enabled?: boolean; liveMode?: boolean }>;
  wallets?: Record<string, { enabled: boolean }>;
  carriers?: Record<string, { enabled: boolean }>;
  taxProfile?: Partial<TaxProfile>;
}

export interface InviteMemberRequest {
  email: string;
  roleCode: string;
}

export interface RegisterWebhookRequest {
  url: string;
  triggers: string[];
}

export interface NexusRequest {
  jurisdiction: string;
}
```

### `tracking.ts`

```ts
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
```
