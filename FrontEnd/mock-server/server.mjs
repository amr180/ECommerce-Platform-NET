// Local fake backend for the Angular app — implements every endpoint of API.md with in-memory state.
// Run:  npm run mock     (listens on :5000, which is where proxy.conf.json points)
// Sign in with any password.  admin@demo.com → admin console,  anything else → customer.
import http from 'node:http';
import { randomUUID } from 'node:crypto';
import {
  CATEGORIES, CUSTOMERS, DEMO_CUSTOMER, FIRST, LAST, ORDERS, PRODUCTS, STATUS_LABEL, imgUrl, int, iso, newOrder, pick, productById, rand, rng, round2, toSummary,
} from './data.mjs';

const PORT = Number(process.env.PORT ?? 5000);
const DELAY = Number(process.env.MOCK_DELAY ?? 250); // ms, makes loading states visible
const BASE = '/api/v1';

// ---------------------------------------------------------------- state
const sessions = new Map(); // sid -> user
const carts = new Map(); // cid -> cart state
const wishlists = new Map(); // user id -> Set
const ADMIN = { id: 'ad1', name: 'Sarah Jenkins', email: 'admin@demo.com', role: 'admin', roleLabel: 'Lead Ops', permissions: ['*'] };
const addresses = [{ id: 'a1', label: 'HQ Office', firstName: 'Alex', lastName: 'Vance', line1: '500 Howard Street, Suite 400', city: 'San Francisco', state: 'CA', postalCode: '94105', countryCode: 'US', isDefault: true }];
let cards = [{ id: 'c1', brand: 'Visa', last4: '4242', expiry: '08/28', isDefault: true }];
let warranties = [{ id: 'w1', productName: 'Aura Pro ANC Headphones', serialNumber: '#APX-ANC-2024-8841', active: true, statusLabel: 'Active' }];
let points = 3480;
const settings = {
  gateways: [
    { id: 'stripe', initials: 'S', name: 'Stripe Connect', badge: 'Primary', description: 'Cards, wallets and 3-D Secure.', enabled: true, liveMode: true, facts: [{ label: 'Merchant ID', value: 'acct_1P4xK9…' }, { label: 'Fees', value: '2.9% + 30¢' }, { label: 'Payout', value: 'T+2 daily' }], tags: ['3-D Secure', 'Radar fraud rules'], actionLabel: 'Configure' },
    { id: 'paypal', initials: 'P', name: 'PayPal Commerce', badge: 'Secondary', description: 'PayPal balance and pay-later.', enabled: true, liveMode: false, facts: [{ label: 'Client ID', value: 'AbC…xYz' }, { label: 'Fees', value: '3.49% + 49¢' }, { label: 'Payout', value: 'T+1' }], tags: ['Buyer protection'], actionLabel: 'Configure' },
  ],
  wallets: [
    { id: 'apple', icon: 'phone_iphone', name: 'Apple Pay', enabled: true, description: 'One-tap checkout on Safari & iOS', tags: [] },
    { id: 'klarna', initials: 'K', name: 'Klarna', enabled: true, description: 'Pay in 4 interest-free installments', tags: [] },
  ],
  payoutRules: [{ id: 'r1', label: 'Operations account', percent: 60 }, { id: 'r2', label: 'Tax reserve', percent: 25 }, { id: 'r3', label: 'Growth fund', percent: 15 }],
  carriers: [
    { id: 'dhl', initials: 'DHL', name: 'DHL Express', badge: 'International', description: 'Priority air freight.', enabled: true, facts: [{ label: 'Account', value: '9482-110-12' }, { label: 'Service', value: 'Express Worldwide' }, { label: 'Cutoff', value: '16:00 local' }], footerNote: 'Pickup daily 17:00' },
    { id: 'fedex', initials: 'FDX', name: 'FedEx Domestic', badge: 'Domestic', description: 'Ground and 2-day.', enabled: true, facts: [{ label: 'Account', value: '5521-880' }, { label: 'Service', value: 'Ground' }, { label: 'Cutoff', value: '15:00' }] },
    { id: 'ups', initials: 'UPS', name: 'UPS Saver', badge: 'Backup', description: 'Fallback carrier.', enabled: false, facts: [{ label: 'Account', value: '—' }, { label: 'Service', value: 'Saver' }, { label: 'Cutoff', value: '—' }] },
  ],
  dispatchRules: [{ id: 'd1', title: 'Express orders → nearest hub', tag: 'Priority 1', description: 'Orders flagged express ship from the hub closest to the destination.' }, { id: 'd2', title: 'Heavy items → Ground', tag: 'Priority 2', description: 'Over 8 kg go FedEx Ground.' }],
  nexus: [{ id: 'n1', jurisdiction: 'US-CA', status: 'Registered', rate: '7.25%', filing: 'Quarterly' }, { id: 'n2', jurisdiction: 'US-TX', status: 'Registered', rate: '6.25%', filing: 'Monthly' }, { id: 'n3', jurisdiction: 'DE', status: 'OSS', rate: '19%', filing: 'Quarterly' }],
  taxProfile: { companyName: 'ApexStore Technologies Inc.', taxId: 'US-84-1234567', autoInvoicing: true },
  team: [
    { id: 't1', name: 'Sarah Jenkins', email: 'admin@demo.com', roleLabel: 'Administrator', twoFactor: 'Enabled', lastSeenLabel: 'Online now' },
    { id: 't2', name: 'Omar Haddad', email: 'omar@demo.com', roleLabel: 'Finance', twoFactor: 'Enabled', lastSeenLabel: '2h ago' },
    { id: 't3', name: 'Priya Nair', email: 'priya@demo.com', roleLabel: 'Operations', twoFactor: 'Pending', lastSeenLabel: 'Yesterday' },
  ],
  webhooks: [{ id: 'wh1', method: 'POST', url: 'https://erp.example.com/hooks/orders', deliverabilityLabel: '99.8% delivered', triggers: ['order.created', 'order.fulfilled'], signature: 'HMAC-SHA256' }],
  tokens: [{ id: 'tk1', name: 'ERP sync', maskedValue: 'apx_live_••••••••••8f2a' }, { id: 'tk2', name: 'Analytics export', maskedValue: 'apx_live_••••••••••c91d' }],
};
const stockOverride = new Map(); // productId -> qty adjustments
const hubs = [{ id: 'h1', name: 'Reno DC (West)', region: 'West', saturationPercent: 91, occupiedM3: 16800, capacityM3: 18500, note: 'Reroute recommended' }, { id: 'h2', name: 'Columbus Hub (East)', region: 'East', saturationPercent: 64, occupiedM3: 21800, capacityM3: 34000, note: 'Optimal load distribution' }, { id: 'h3', name: 'Dallas Facility (South)', region: 'South', saturationPercent: 78, occupiedM3: 23400, capacityM3: 30000 }];

// ---------------------------------------------------------------- helpers
const send = (res, status, body, headers = {}) => {
  const isJson = body !== undefined && typeof body !== 'string' && !Buffer.isBuffer(body);
  res.writeHead(status, { 'Content-Type': isJson ? (status >= 400 ? 'application/problem+json' : 'application/json') : (headers['Content-Type'] ?? 'text/plain'), ...headers });
  res.end(status === 204 || body === undefined ? undefined : isJson ? JSON.stringify(body) : body);
};
const problem = (res, status, title, detail) => send(res, status, { status, title, detail });
const readBody = (req) => new Promise((resolve) => {
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => { const raw = Buffer.concat(chunks).toString(); try { resolve(JSON.parse(raw || '{}')); } catch { resolve({}); } });
});
const cookies = (req) => Object.fromEntries((req.headers.cookie ?? '').split(';').filter(Boolean).map((c) => c.trim().split('=').map(decodeURIComponent)));
const paginate = (list, q) => {
  const pageSize = Math.max(1, Math.min(100, Number(q.get('pageSize')) || 10));
  const page = Math.max(1, Number(q.get('page')) || 1);
  return { items: list.slice((page - 1) * pageSize, page * pageSize), total: list.length, page, pageSize };
};
const all = (q, k) => q.getAll(k);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const delta = (value, unit = 'percent', trend = value >= 0 ? 'positive' : 'negative', extra = {}) => ({ value, unit, trend, ...extra });
const pretty = (s) => s.replace(/_/g, ' ');

// ---------------------------------------------------------------- store content
const CONFIG = {
  storeName: 'ApexStore', legalName: 'ApexStore Technologies Inc.', tagline: 'Performance Retail', currency: 'USD', locale: 'en-US', supportedCurrencies: ['USD', 'EUR', 'GBP'], defaultCountryCode: 'US',
  announcement: { message: 'Flash Sale: 20% OFF sitewide with code APEX20 • Free Express Delivery today only!', shortMessage: '20% OFF sitewide with code APEX20', couponCode: 'APEX20' },
  utilityLinks: [{ label: 'Track Order', route: '/orders/track' }, { label: 'Help Center', route: '/' }],
  navigation: [{ label: 'All Products', route: '/' }, ...CATEGORIES.slice(0, 3).map((c) => ({ label: c.name, route: '/', queryParams: { category: c.slug } })), { label: 'Best Sellers', route: '/', queryParams: { collection: 'best-sellers' } }, { label: '⚡ Flash Deals', route: '/', queryParams: { collection: 'flash-deals' }, highlight: true }],
  trustBar: [{ icon: 'flight_takeoff', title: 'Free 2-Day Air Shipping', subtitle: 'On all orders over $50' }, { icon: 'thumb_up', title: '30-Day Risk-Free Trial', subtitle: 'Zero restocking fees on returns' }, { icon: 'verified_user', title: 'Official 2-Year Warranty', subtitle: 'Instant replacement coverage' }, { icon: 'reviews', title: '4.9/5 TrustScore', subtitle: '12,400+ Verified Buyers' }],
  assurances: [{ icon: 'verified_user', title: '100% Genuine Hardware', subtitle: 'Direct factory dispatch guarantee' }, { icon: 'process_chart', title: '30-Day Free Returns', subtitle: 'Instant prepaid digital return barcode' }, { icon: 'support', title: 'Human Specialist Support', subtitle: 'Response time avg under 90 seconds' }, { icon: 'recycling', title: 'Carbon-Neutral Freight', subtitle: '100% certified offset delivery routing' }],
  paymentMethods: ['card', 'apple_pay', 'paypal', 'klarna'],
  footer: {
    description: 'Engineered essentials for modern creators, remote professionals, and high-performance workspaces.', ratingSummary: { rating: 4.9, text: '4.9/5 from 18,400+ verified buyers' },
    guarantees: [{ icon: 'verified_user', title: 'Bank-Grade Security', subtitle: '256-bit SSL encryption on all transactions' }, { icon: 'published_with_changes', title: '30-Day Guarantee', subtitle: 'Hassle-free refunds & simple return labels' }, { icon: 'local_shipping', title: 'Fast Global Shipping', subtitle: 'Direct fulfillment with live order dispatch tracking' }],
    columns: [{ title: 'Catalog', links: [{ label: 'All Products', route: '/' }, ...CATEGORIES.slice(0, 3).map((c) => ({ label: c.name, route: '/', queryParams: { category: c.slug } }))] }, { title: 'Support', links: [{ label: 'Track Package', route: '/orders/track' }, { label: 'Help Center', route: '/' }] }],
    newsletter: { headline: 'Unlock $15 Off Your First Order', description: 'Get priority access to limited hardware drops, flash restocks, and weekly member promotions.', note: 'No spam. Unsubscribe anytime in 1-click.' },
    legalLinks: [{ label: 'Privacy', route: '/' }, { label: 'Terms', route: '/' }], copyright: '© 2026 ApexStore Technologies Inc. All rights reserved.',
  },
};
const FAQS = [['How fast will my order arrive?', 'Orders submitted by 4:00 PM CST are packaged and dispatched same-day. Express orders arrive in 1-2 business days.'], ['What is the 30-Day Risk-Free Trial policy?', 'Try any product at home for 30 days. If it is not right for you, return it free of charge.'], ['Do you ship internationally?', 'Yes. We ship to 40+ countries with fully tracked carrier services.'], ['How does the warranty work?', 'Every product includes a 2-year hardware warranty with rapid replacement.'], ['Can I change my order after checkout?', 'You can modify or cancel until the order enters the packing stage.']].map(([question, answer], i) => ({ id: `f${i}`, question, answer }));

const REVIEW_BODIES = ['Hands down the best I have owned. Build quality is exceptional.', 'The clarity and responsiveness are absurd for this price point.', 'Arrived next morning, set up in two minutes. Flawless.', 'Replaced my old setup and never looked back. Highly recommended.', 'Great value, though the packaging could be better.', 'Battery life exceeded expectations. Very happy.'];
const reviewsFor = (p, n = 12) => {
  const r = rng(Number(p.id.slice(1)) * 97);
  return Array.from({ length: n }, (_, i) => ({ id: `${p.id}r${i}`, rating: r() > 0.15 ? 5 : r() > 0.5 ? 4 : 3, title: r() > 0.5 ? 'Worth every penny' : undefined, body: REVIEW_BODIES[Math.floor(r() * REVIEW_BODIES.length)], authorName: `${FIRST[Math.floor(r() * FIRST.length)]} ${LAST[Math.floor(r() * LAST.length)].charAt(0)}.`, authorRole: r() > 0.6 ? 'Verified creator' : undefined, variantName: p.variants[0]?.name, verified: r() > 0.1, createdAt: iso(60 * 24 * (i + 1) * 3) }));
};
const detailOf = (p) => ({
  ...toSummary(p),
  tagline: 'Precision-engineered performance with studio-grade materials and a two-year global warranty.',
  breadcrumb: [{ label: 'Home', route: '/' }, { label: p.category.name, route: '/', queryParams: { category: p.category.slug } }, { label: p.name }],
  gallery: ['Studio 01', 'Detail', 'Lifestyle', 'In the box'].map((label, i) => ({ url: imgUrl(`${p.id}g${i}`, label, (Number(p.id.slice(1)) * 37 + i * 25) % 360), label })),
  badges: [{ icon: 'workspace_premium', label: '#1 Pick 2026', tone: 'primary' }, { icon: 'bolt', label: 'Fast dispatch', tone: 'secondary' }],
  recommendPercent: 90 + (Number(p.id.slice(1)) % 9), viewersNow: 10 + (Number(p.id.slice(1)) % 60),
  socialProof: { headline: `${p.reviewCount.toLocaleString()} customers switched`, subline: `Rated ${p.rating} / 5 across verified reviews`, initials: ['MK', 'ER', 'JL'] },
  demandNotice: p.stockQty > 0 && p.stockQty <= 20 ? { title: `High demand: only ${p.stockQty} units remaining at this price`, dispatchCutoffAt: new Date(Date.now() + 74 * 60000).toISOString() } : undefined,
  bundle: { id: `b-${p.id}`, title: 'Frequently Bought Together', description: 'Add the travel pod & 2m braided cable', extraPrice: 39, individualPrice: 58, savePercent: 30 },
  policies: [{ icon: 'verified_user', title: '30-Day Risk-Free Trial & Free Returns', body: 'Try it in your own workspace. Not convinced? Return it free.' }, { icon: 'shield', title: '2-Year Global Hardware Warranty', body: 'Full coverage with rapid replacement.' }, { icon: 'local_shipping', title: 'Free 2-day shipping over $50', body: 'Ships from the nearest of our three hubs.' }],
  expressWallets: ['apple_pay', 'google_pay', 'shop_pay', 'paypal'],
  featureSection: { eyebrow: 'Engineering masterclass', title: 'Engineered for zero compromise', intro: 'Every component was balanced for the best possible result.', items: [{ icon: 'graphic_eq', title: 'Reference-grade internals', description: 'Tuned and measured on every unit before it leaves the factory.', metrics: [{ value: '0.02%', label: 'Distortion' }, { value: '45 kHz', label: 'Ceiling' }] }, { icon: 'bolt', title: 'All-day power', description: 'Charges in minutes, lasts for days.', footnote: { icon: 'battery_charging_full', text: 'FAST CHARGE READY' } }, { icon: 'devices', title: 'Works with everything', description: 'Seamless multipoint connection across your devices.', metrics: [{ value: '3', label: 'Devices at once' }, { value: '10 m', label: 'Range' }] }] },
});
const dealsBlock = () => ({
  title: 'Apex Priority Flash Deals', badge: 'Time-Limited Inventory Cleared Daily', nextBatchAt: new Date(Date.now() + 2.2 * 3600000).toISOString(),
  items: PRODUCTS.filter((p) => p.compareAtPrice && p.inStock).slice(0, 6).map((p, i) => ({ product: toSummary(p), discountPercent: Math.round((1 - p.price / p.compareAtPrice) * 100), claimedPercent: 70 + ((i * 7) % 28), claimedLabel: `${70 + ((i * 7) % 28)}% Claimed`, unitsLabel: `Only ${p.stockQty} units left` })),
});

// ---------------------------------------------------------------- cart
const cartFor = (cid) => { if (!carts.has(cid)) carts.set(cid, { items: [], coupon: null, method: 'std', address: null, credit: false }); return carts.get(cid); };
const buildCart = (cid, user) => {
  const c = cartFor(cid);
  const lines = c.items.map((it) => {
    const p = productById(it.productId); const variant = p.variants.find((v) => v.id === it.variantId) ?? p.variants[0];
    const unit = it.unitPrice ?? p.price;
    return { id: it.id, productId: p.id, slug: p.slug, name: it.name ?? p.name, variantLabel: it.name ? 'Bundle add-on' : `Color: ${variant?.name}`, imageUrl: p.imageUrl, tag: p.badge ? 'PRO' : undefined, quantity: it.qty, maxQuantity: Math.min(10, p.stockQty), unitPrice: unit, compareAtUnitPrice: it.unitPrice ? undefined : p.compareAtPrice, lineTotal: round2(unit * it.qty), availabilityNote: p.stockQty <= 5 ? `Low Stock (Only ${p.stockQty} Left)` : 'Ready for instant dispatch', availabilityTone: p.stockQty <= 5 ? 'warning' : 'good' };
  });
  const subtotal = round2(lines.reduce((s, l) => s + l.lineTotal, 0));
  const couponAmount = c.coupon && subtotal >= 50 ? 20 : 0;
  const methods = [{ code: 'std', name: 'Standard Ground', description: 'Delivery in 3-5 business days', carrierLabel: 'FedEx Domestic', price: 4.99, effectivePrice: subtotal >= 50 ? 0 : 4.99 }, { code: 'vip', name: 'VIP Priority Express', description: 'Guaranteed Next-Day by 2:00 PM', carrierLabel: 'Priority Air Hub Dispatched', price: 18, effectivePrice: c.coupon ? 0 : 18, icon: 'bolt' }];
  const sel = methods.find((m) => m.code === c.method) ?? methods[0];
  const shipping = lines.length ? sel.effectivePrice : 0;
  const tax = round2((subtotal - couponAmount) * 0.048);
  const credit = c.credit && user ? Math.min(34.8, subtotal) : 0;
  const total = round2(Math.max(0, subtotal - couponAmount + shipping + tax - credit));
  const savings = round2(lines.reduce((s, l) => s + ((l.compareAtUnitPrice ?? l.unitPrice) - l.unitPrice) * l.quantity, 0) + couponAmount + (sel.price - sel.effectivePrice));
  const sug = PRODUCTS.find((p) => p.category.slug === 'cables' && !c.items.some((i) => i.productId === p.id));
  return {
    id: cid, items: lines, itemCount: lines.reduce((s, l) => s + l.quantity, 0),
    coupon: couponAmount ? { code: c.coupon, description: `Coupon code ${c.coupon} gives you $20 discount & free VIP express routing!`, discountAmount: couponAmount } : undefined,
    subtotal, discountTotal: couponAmount, shippingTotal: shipping, shippingListPrice: lines.length ? sel.price : 0, taxTotal: tax, taxLabel: 'Estimated Tax (4.8%)', storeCreditApplied: credit, total, savingsTotal: savings, currency: 'USD',
    reservedUntil: lines.length ? new Date(Date.now() + 9.5 * 60000).toISOString() : undefined,
    stockNote: lines.some((l) => l.availabilityTone === 'warning') ? { text: 'Some items are low in stock', tone: 'warning' } : lines.length ? { text: 'All items in-stock at US-East Hub', tone: 'good' } : undefined,
    shippingMethods: methods, selectedShippingMethod: sel.code, deliveryEstimate: sel.code === 'vip' ? 'Tomorrow, 1:30 PM - 3:00 PM' : 'In 3-5 business days',
    installments: { count: 4, apr: '0% APR', schedule: ['Today', '2 weeks', '4 weeks', '6 weeks'].map((label) => ({ label, amount: round2(total / 4) })) },
    availablePaymentMethods: CONFIG.paymentMethods, savedAddresses: user ? addresses : [], savedCards: user ? cards : [],
    shippingAddress: c.address ?? (user ? addresses[0] : undefined),
    suggestion: sug ? { productId: sug.id, name: sug.name, description: 'Frequently paired add-on. Includes lifetime warranty.', badge: 'SAVE 45%', price: round2(sug.price * 0.55), imageUrl: sug.imageUrl } : undefined,
    review: { initials: 'JD', rating: 5, label: 'Verified Buyer', quote: 'Arrived next morning in NYC. Seamless checkout and flawless build.' },
  };
};

// ---------------------------------------------------------------- derived views
const accountOrder = (o) => ({
  id: o.id, number: o.number, placedAt: o.placedAt, placedAtLabel: new Date(o.placedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), total: o.total, status: o.status, statusLabel: o.statusLabel,
  statusTone: ['in_transit', 'out_for_delivery', 'ready_to_pack', 'awaiting_carrier'].includes(o.status) ? 'active' : o.status === 'delivered' ? 'done' : 'pending',
  shipment: ['in_transit', 'out_for_delivery', 'awaiting_carrier'].includes(o.status) ? { carrierLabel: o.carrier.name, etaLabel: 'Arrives tomorrow by 2:00 PM', trackingNumber: o.carrier.trackingNumber ?? '—' } : undefined,
  items: o.items.map((l) => ({ slug: l.slug, name: l.name, category: productById(l.productId)?.category.name ?? 'Hardware', imageUrl: l.imageUrl, options: l.options, quantity: l.quantity, serialNumber: o.status === 'delivered' ? `SN-${l.sku}` : undefined, warrantyLabel: o.status === 'delivered' ? '2-year care' : undefined, lineTotal: l.lineTotal })),
  footerNote: o.status === 'delivered' ? 'Free returns until the 30-day window ends' : 'Free returns within 30 days of delivery', invoiceUrl: `${BASE}/store/orders/${o.number}/invoice`,
  can: { buyAgain: true, return: o.status === 'delivered', warrantyClaim: o.status === 'delivered', review: o.status === 'delivered', modify: ['pending', 'ready_to_pack'].includes(o.status), support: true },
});
const STAGES = ['Order Placed', 'Packed & QC Passed', 'In Transit (Air Cargo)', 'Out for Delivery', 'Delivery Completed'];
const STAGE_ICON = ['check', 'inventory_2', 'flight', 'local_shipping', 'home'];
const stageIndex = (s) => ({ pending: 0, ready_to_pack: 1, awaiting_carrier: 1, in_transit: 2, out_for_delivery: 3, delivered: 4 }[s] ?? 0);
const tracking = (o) => {
  const cur = stageIndex(o.status);
  const fmt = (m) => new Date(Date.now() - m * 60000).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  return {
    orderNumber: o.number, trackingId: o.carrier.trackingNumber ?? '—', priorityLabel: o.priority === 'express' ? 'Live Express Priority' : undefined, placedAtLabel: new Date(o.placedAt).toLocaleString(), warehouseLabel: 'Reno Western DC', lastUpdatedLabel: '4 mins ago',
    eta: { headline: 'Tomorrow, 2:00 PM', window: 'Window 1:15 PM - 2:45 PM' }, carrier: { icon: o.carrier.icon, title: `${o.carrier.name} • On Schedule`, trackingNumber: o.carrier.trackingNumber ?? '—' },
    destination: { line1: '1248 Horizon Way, Suite 400', line2: `${o.destination.city}, ${o.destination.countryName}` }, stageSummary: `STAGE ${cur + 1} OF 5: ${STAGES[cur].toUpperCase()}`,
    stages: STAGES.map((label, i) => ({ key: String(i), label, timestampLabel: i <= cur ? fmt((5 - i) * 420) : 'Est. tomorrow', detail: ['Payment Verified', '14-point quality check', 'Departed hub', cur === 3 ? 'Courier en route (4 stops left)' : 'Courier assigned', 'Requires door photo verification'][i], state: i < cur ? 'done' : i === cur ? 'current' : 'upcoming', icon: STAGE_ICON[i] })),
    events: Array.from({ length: cur + 2 }, (_, i) => ({ occurredAtLabel: fmt(i * 380), title: ['Out for delivery', 'Departed facility', 'Packed', 'Order confirmed', 'Payment verified'][i % 5], detail: i === 0 ? 'Local hub' : undefined })),
    courier: cur === 3 ? { name: 'Michael R.', initials: 'MR', ratingLabel: '4.96 (1,420 drops)', vehicleLabel: 'White Ford E-Transit EV • Plate #7APX90', stopsAheadLabel: '4 stops ahead of you', distanceLabel: 'Courier van • 1.2 mi away', phone: '+14155550100', gpsLabel: 'GPS Signal: High Accuracy' } : undefined,
    deliveryInstruction: 'Leave at front porch. Ring bell twice.',
    contents: { packageLabel: 'Box 1 of 1 • 2.4 lbs', items: o.items, subtotal: o.subtotal, shippingLabel: 'FREE (VIP Member)', tax: o.tax, total: o.total, paidWithLabel: o.paidWith },
    warranty: { title: 'Care 2-Year Protection Active', serialLabel: `Serial Registration: #${o.number}`, description: 'Covers hardware faults and accidental damage with overnight replacement.' },
    upsell: { productId: PRODUCTS[2].id, name: PRODUCTS[2].name, imageUrl: PRODUCTS[2].imageUrl, price: round2(PRODUCTS[2].price * 0.85), compareAtPrice: PRODUCTS[2].price, badge: 'SAVE 15%', code: 'APX-NEXT15', description: "Ship together with tomorrow's secondary drop." },
  };
};
const FILTERS = { unfulfilled: ['pending', 'ready_to_pack'], ready_to_ship: ['ready_to_pack', 'awaiting_carrier'], in_transit: ['in_transit', 'out_for_delivery'], hold: ['on_hold'], returned: ['returned'] };
const orderCounts = () => ({ all: ORDERS.length, ...Object.fromEntries(Object.entries(FILTERS).map(([k, v]) => [k, ORDERS.filter((o) => v.includes(o.status)).length])) });
const stockOf = (p) => stockOverride.get(p.id) ?? p.stockQty;
const invItem = (p) => {
  const qty = stockOf(p); const safety = 20 + (Number(p.id.slice(1)) % 5) * 10; const r = rng(Number(p.id.slice(1)));
  const split = [Math.floor(qty * 0.4), Math.floor(qty * 0.35)]; split.push(qty - split[0] - split[1]);
  const state = qty === 0 ? 'out' : qty < safety ? 'low' : Number(p.id.slice(1)) % 17 === 0 ? 'inbound' : 'optimal';
  const cost = round2(p.price * 0.45);
  return { id: p.id, sku: p.sku, name: p.name, category: p.category.name, imageUrl: p.imageUrl, allocations: hubs.map((h, i) => ({ hubId: h.id, hubName: h.name.split(' (')[0], units: split[i] })).filter((a) => a.units > 0), available: qty, healthPercent: Math.min(100, Math.round((qty / (safety * 3)) * 100)), healthLabel: qty === 0 ? 'Depleted' : state === 'low' ? `Low (${Math.round((qty / safety) * 100)}%)` : `Healthy (${Math.min(100, Math.round((qty / (safety * 3)) * 100))}%)`, inboundLabel: state === 'inbound' ? '+600 inbound' : undefined, committed: Math.floor(r() * 60), safetyMin: safety, unitCost: cost, msrp: p.price, marginPercent: Math.round((1 - cost / p.price) * 100), state: { code: state, label: { optimal: 'Optimal', low: 'Low Stock', out: 'Out of Stock', inbound: 'Restock Scheduled' }[state] }, actions: state === 'out' ? ['adjust', 'expedite_po'] : state === 'low' ? ['adjust', 'history', 'fast_reorder'] : state === 'inbound' ? ['adjust', 'track_manifest'] : ['adjust', 'history', 'reorder'] };
};
const series = (range) => {
  const days = { '7d': 7, '30d': 30, '90d': 90, ytd: Math.max(30, Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 1)) / 864e5)) }[range] ?? 30;
  const r = rng(days * 13);
  const points = Array.from({ length: days }, (_, i) => { const g = 4200 + i * (180 * 30 / days) + Math.sin(i / 3) * 900 + r() * 400; return { date: new Date(Date.now() - (days - 1 - i) * 864e5).toISOString().slice(0, 10), gross: round2(g), net: round2(g * 0.31), fulfillmentCost: round2(g * 0.1) }; });
  const peakIndex = points.reduce((b, p, i, a) => (p.gross > a[b].gross ? i : b), 0);
  points[peakIndex].channels = { direct: 54, paid: 32, organic: 14 };
  return { range, title: 'Revenue Velocity & Margins', subtitle: 'Gross GMV versus recognized Net Margin after platform fees & transit costs', totals: { gross: round2(points.reduce((s, p) => s + p.gross, 0)), net: round2(points.reduce((s, p) => s + p.net, 0)), netMarginPercent: 31.3, fulfillmentCost: round2(points.reduce((s, p) => s + p.fulfillmentCost, 0)) }, points, peakIndex };
};
const FX = { USD: 1, EUR: 0.92, GBP: 0.79 };
const fxn = (q) => FX[q.get('currency') ?? 'USD'] ?? 1;
const PERIODS = [{ code: '2026-q4', label: 'Q4 2026', compareLabel: 'vs Q3 2026' }, { code: '2026-q3', label: 'Q3 2026', compareLabel: 'vs Q2 2026' }];
const csv = (res, name, header, rows) => send(res, 200, [header, ...rows].map((r) => r.join(',')).join('\n'), { 'Content-Type': 'text/csv', 'Content-Disposition': `attachment; filename="${name}"` });
const doc = (res, name, text) => send(res, 200, text, { 'Content-Type': 'text/plain', 'Content-Disposition': `inline; filename="${name}"` });

// ---------------------------------------------------------------- router
const routes = [];
const on = (method, pattern, handler) => routes.push({ method, re: new RegExp('^' + pattern.replace(/\{(\w+)\}/g, '(?<$1>[^/]+)') + '$'), handler });

// auth + config
on('GET', '/config', (c) => c.json(CONFIG));
on('GET', '/auth/me', (c) => (c.user ? c.json(c.user) : c.fail(401, 'Not signed in')));
on('POST', '/auth/login', (c) => {
  const email = String(c.body.email ?? '').toLowerCase(); if (!email || !c.body.password) return c.fail(422, 'Invalid credentials', 'Enter an email and a password.');
  const area = c.q.get('area');
  const isAdmin = email.startsWith('admin');
  if (area === 'admin' && !isAdmin) return c.fail(403, 'Not allowed', 'This account cannot access the admin console (use admin@demo.com).');
  const user = isAdmin ? ADMIN : { id: DEMO_CUSTOMER.id, name: email === DEMO_CUSTOMER.email ? DEMO_CUSTOMER.name : email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()), email, role: 'customer', permissions: [] };
  c.login(user); c.json(user);
});
on('POST', '/auth/register', (c) => { const user = { id: DEMO_CUSTOMER.id, name: c.body.name, email: c.body.email, role: 'customer', permissions: [] }; c.login(user); c.json(user); });
on('POST', '/auth/logout', (c) => { c.logout(); c.empty(); });

// catalog
on('GET', '/store/products', (c) => {
  const q = c.q; const text = (q.get('q') ?? '').toLowerCase(); const cats = all(q, 'categories'); const max = Number(q.get('maxPrice')) || 0; const minRating = Number(q.get('minRating')) || 0;
  let base = PRODUCTS.filter((p) => !text || p.name.toLowerCase().includes(text) || p.sku.toLowerCase().includes(text) || p.category.name.toLowerCase().includes(text));
  if (q.get('collection') === 'flash-deals') base = base.filter((p) => p.compareAtPrice);
  if (q.get('collection') === 'best-sellers') base = [...base].sort((a, b) => b._sold - a._sold).slice(0, 60);
  let list = base.filter((p) => (!cats.length || cats.includes(p.category.slug)) && (!max || p.price <= max) && (!minRating || p.rating >= minRating) && (q.get('inStockOnly') !== 'true' || p.inStock));
  const sort = q.get('sort') ?? 'featured';
  list = [...list].sort({ featured: (a, b) => b.rating * Math.log(b.reviewCount) - a.rating * Math.log(a.reviewCount), 'price-asc': (a, b) => a.price - b.price, 'price-desc': (a, b) => b.price - a.price, scarcity: (a, b) => a.stockQty - b.stockQty }[sort] ?? (() => 0));
  const pg = paginate(list, q);
  c.json({ ...pg, items: pg.items.map(toSummary), facets: { categories: CATEGORIES.map((k) => ({ slug: k.slug, name: k.name, count: base.filter((p) => p.category.slug === k.slug).length })), priceRange: { min: Math.floor(Math.min(...base.map((p) => p.price), 0)), max: Math.ceil(Math.max(...base.map((p) => p.price), 1)) }, ratings: [{ minRating: 4.8, count: base.filter((p) => p.rating >= 4.8).length }] }, fulfillmentNote: { title: 'Austin Hub Dispatch', text: 'Orders before 4 PM CST ship today.' } });
});
on('GET', '/store/products/{slug}/reviews', (c) => {
  const p = PRODUCTS.find((x) => x.slug === c.params.slug); if (!p) return c.fail(404, 'Product not found');
  const all_ = reviewsFor(p, 24); const pg = paginate(all_, new URLSearchParams({ page: c.q.get('page') ?? '1', pageSize: '5' }));
  c.json({ average: p.rating, total: p.reviewCount, satisfactionPercent: Math.round(p.rating * 20), breakdown: [{ stars: 5, percent: 78 }, { stars: 4, percent: 15 }, { stars: 3, percent: 5 }, { stars: 2, percent: 1.2 }, { stars: 1, percent: 0.8 }], items: pg.items });
});
on('POST', '/store/products/{slug}/reviews', (c) => c.empty());
on('GET', '/store/products/{slug}', (c) => { const p = PRODUCTS.find((x) => x.slug === c.params.slug); return p ? c.json(detailOf(p)) : c.fail(404, 'Product not found'); });
on('GET', '/store/home/hero', (c) => { const p = PRODUCTS.find((x) => x.category.slug === 'audio' && x.compareAtPrice && x.inStock) ?? PRODUCTS[0]; c.json({ eyebrow: 'PREMIUM LAUNCH DROP', headline: 'Engineered for Pure Acoustic Immersion.', description: 'Custom drivers, hybrid active noise cancellation and 62 hours of lossless studio playback.', product: toSummary(p), rating: p.rating, ratingText: `(${p.reviewCount.toLocaleString()}+ verified reviews)`, promoEndsAt: new Date(Date.now() + 4.5 * 3600000).toISOString(), ctaLabel: 'Buy Now • Free Express Shipping', secondaryCtaLabel: 'View details', assurances: [{ icon: 'check_circle', text: 'In Stock, Dispatches in 4 hrs' }, { icon: 'verified', text: '30-Day Money-Back Guarantee' }, { icon: 'lock', text: '256-bit Encrypted Checkout' }], stockBadge: `Only ${Math.max(1, Math.min(9, p.stockQty))} Left in North America`, callout: { icon: 'graphic_eq', title: 'Ultra-Wide Dynamic Range', subtitle: '4Hz – 48,000Hz lossless aptX-HD', tag: 'Hi-Res Audio' } }); });
on('GET', '/store/deals', (c) => c.json(dealsBlock()));
on('GET', '/store/reviews/featured', (c) => c.json(reviewsFor(PRODUCTS[0], 3).map((r, i) => ({ ...r, authorRole: ['Lead Sound Designer', 'Software Architect', 'Video Editor'][i] })))); 
on('GET', '/store/faqs', (c) => c.json(FAQS));
on('GET', '/store/activity/recent-purchases', (c) => c.json(Array.from({ length: 5 }, (_, i) => { const p = PRODUCTS[int(0, 80)]; return { buyerLabel: `${pick(FIRST)} from ${pick(['Austin', 'London', 'Berlin', 'Cairo', 'Toronto'])}`, productName: p.name, productSlug: p.slug, imageUrl: p.imageUrl, occurredAt: iso(int(2, 40)) }; })));
on('POST', '/store/newsletter', (c) => c.empty());

// wishlist
on('GET', '/store/wishlist/products', (c) => c.need() && c.json([...(wishlists.get(c.user.id) ?? [])].map((id) => toSummary(productById(id)))));
on('GET', '/store/wishlist', (c) => c.need() && c.json([...(wishlists.get(c.user.id) ?? [])]));
on('PUT', '/store/wishlist/{productId}', (c) => { if (!c.need()) return; const s = wishlists.get(c.user.id) ?? new Set(); s.add(c.params.productId); wishlists.set(c.user.id, s); c.empty(); });
on('DELETE', '/store/wishlist/{productId}', (c) => { if (!c.need()) return; wishlists.get(c.user.id)?.delete(c.params.productId); c.empty(); });

// cart & checkout
on('GET', '/store/cart', (c) => c.json(buildCart(c.cid, c.user)));
on('POST', '/store/cart/items', (c) => {
  const p = productById(c.body.productId); if (!p) return c.fail(404, 'Product not found'); if (!p.inStock) return c.fail(409, 'Out of stock', `${p.name} is out of stock.`);
  const cart = cartFor(c.cid); const ex = cart.items.find((i) => i.productId === p.id && i.variantId === c.body.variantId && !i.name);
  if (ex) ex.qty = Math.min(10, ex.qty + (c.body.quantity ?? 1)); else cart.items.push({ id: randomUUID(), productId: p.id, variantId: c.body.variantId, qty: c.body.quantity ?? 1 });
  if (c.body.bundleId) cart.items.push({ id: randomUUID(), productId: p.id, name: `${p.name} — travel pod & cable bundle`, unitPrice: 39, qty: 1 });
  c.json(buildCart(c.cid, c.user));
});
on('PATCH', '/store/cart/items/{itemId}', (c) => { const it = cartFor(c.cid).items.find((i) => i.id === c.params.itemId); if (!it) return c.fail(404, 'Item not found'); const p = productById(it.productId); if (c.body.quantity > p.stockQty) return c.fail(409, 'Not enough stock', `Only ${p.stockQty} available.`); it.qty = Math.max(1, c.body.quantity); c.json(buildCart(c.cid, c.user)); });
on('DELETE', '/store/cart/items/{itemId}', (c) => { const cart = cartFor(c.cid); cart.items = cart.items.filter((i) => i.id !== c.params.itemId); c.json(buildCart(c.cid, c.user)); });
on('PUT', '/store/cart/coupon', (c) => { const code = String(c.body.code ?? '').toUpperCase(); if (code !== 'APEX20') return c.fail(422, 'Invalid coupon', `“${code}” is not a valid code. Try APEX20.`); cartFor(c.cid).coupon = code; c.json(buildCart(c.cid, c.user)); });
on('DELETE', '/store/cart/coupon', (c) => { cartFor(c.cid).coupon = null; c.json(buildCart(c.cid, c.user)); });
on('PUT', '/store/cart/shipping-address', (c) => { cartFor(c.cid).address = c.body; c.json(buildCart(c.cid, c.user)); });
on('PUT', '/store/cart/shipping-method', (c) => { cartFor(c.cid).method = c.body.code; c.json(buildCart(c.cid, c.user)); });
on('POST', '/store/cart/store-credit', (c) => { if (!c.need()) return; cartFor(c.cid).credit = true; c.json(buildCart(c.cid, c.user)); });
on('POST', '/store/payments/tokenize', (c) => (String(c.body.number ?? '').startsWith('4000000000000002') ? c.fail(402, 'Card declined', 'Your card was declined.') : c.json({ token: `tok_${randomUUID().slice(0, 8)}` })));
on('POST', '/store/checkout', (c) => {
  if (!c.need()) return; const cart = cartFor(c.cid); if (!cart.items.length) return c.fail(422, 'Your bag is empty');
  const view = buildCart(c.cid, c.user);
  const o = newOrder({ id: c.user.id, name: c.user.name, email: c.user.email }, cart.items.map((i) => ({ p: productById(i.productId), qty: i.qty })), view.total);
  cart.items.forEach((i) => stockOverride.set(i.productId, Math.max(0, stockOf(productById(i.productId)) - i.qty)));
  carts.delete(c.cid);
  if (c.body.payment?.savePaymentMethod) cards = [...cards, { id: randomUUID(), brand: 'Visa', last4: '0001', expiry: '12/29', isDefault: false }];
  c.json({ orderNumber: o.number });
});

// tracking
const orderByNumber = (n) => ORDERS.find((o) => o.number === n);
on('GET', '/store/orders/{n}/tracking', (c) => { const o = orderByNumber(c.params.n); if (!o) return c.fail(404, 'Order not found'); const contact = (c.q.get('contact') ?? '').toLowerCase(); if (!c.user && contact !== o.customer.email.toLowerCase()) return c.fail(404, 'Order not found', 'We could not match that order with this contact.'); c.json(tracking(o)); });
for (const [m, p] of [['PUT', 'alerts'], ['PUT', 'delivery-instructions'], ['POST', 'courier-notes'], ['POST', 'address-change-requests'], ['POST', 'delay-reports'], ['POST', 'upsell']]) on(m, `/store/orders/{n}/${p}`, (c) => c.empty());
on('GET', '/store/orders/{n}/invoice', (c) => doc(c.res, `${c.params.n}.txt`, `INVOICE ${c.params.n}\nThank you for your order.`));

// account
on('GET', '/store/account', (c) => c.need() && c.json({ id: c.user.id, name: c.user.name, initials: c.user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase(), email: c.user.email, customerCode: 'CUST-98214', verified: true, tierLabel: 'VIP Member', lifetimeSavings: { amount: 1240 }, totalOrders: ORDERS.filter((o) => o.customer.email === c.user.email).length, club: { statusLabel: 'Platinum', progressPercent: 72, remainingLabel: '280 pts to Titanium' }, loyalty: { points, creditValue: round2(points / 100), ringPercent: 72, perks: [{ id: 'k1', icon: 'local_shipping', label: 'Free express upgrade', costPoints: 500, affordable: points >= 500 }, { id: 'k2', icon: 'redeem', label: '$25 store credit', costPoints: 2500, affordable: points >= 2500 }] }, warranties, defaultAddress: addresses.find((a) => a.isDefault), defaultCard: cards.find((k) => k.isDefault) }));
on('GET', '/store/account/orders', (c) => {
  if (!c.need()) return; const t = (c.q.get('q') ?? '').toLowerCase(); const st = c.q.get('status');
  let list = ORDERS.filter((o) => o.customer.email === c.user.email || (c.user.role === 'customer' && o.customer.id === DEMO_CUSTOMER.id && c.user.id === DEMO_CUSTOMER.id));
  if (t) list = list.filter((o) => o.number.toLowerCase().includes(t) || o.items.some((l) => l.name.toLowerCase().includes(t)));
  if (st === 'active') list = list.filter((o) => ['pending', 'ready_to_pack', 'awaiting_carrier', 'in_transit', 'out_for_delivery'].includes(o.status)); if (st === 'delivered') list = list.filter((o) => o.status === 'delivered');
  const pg = paginate(list, c.q); c.json({ ...pg, items: pg.items.map(accountOrder), periods: [{ code: '30d', label: 'Last 30 days' }, { code: '90d', label: 'Last 90 days' }], statuses: [{ code: 'active', label: 'In progress' }, { code: 'delivered', label: 'Delivered' }] });
});
for (const p of ['buy-again', 'returns', 'warranty-claims', 'cancel']) on('POST', `/store/account/orders/{n}/${p}`, (c) => { if (p === 'cancel') { const o = orderByNumber(c.params.n); if (o) { o.status = 'cancelled'; o.statusLabel = 'Cancelled'; } } c.empty(); });
on('POST', '/store/support/tickets', (c) => c.empty());
on('GET', '/store/account/addresses', (c) => c.json(addresses));
on('POST', '/store/account/addresses', (c) => { const a = { ...c.body, id: randomUUID() }; if (a.isDefault) addresses.forEach((x) => (x.isDefault = false)); addresses.push(a); c.json(a); });
on('PUT', '/store/account/addresses/{id}', (c) => { const i = addresses.findIndex((a) => a.id === c.params.id); if (i < 0) return c.fail(404, 'Not found'); if (c.body.isDefault) addresses.forEach((x) => (x.isDefault = false)); addresses[i] = { ...addresses[i], ...c.body }; c.json(addresses[i]); });
on('DELETE', '/store/account/addresses/{id}', (c) => { const i = addresses.findIndex((a) => a.id === c.params.id); if (i >= 0) addresses.splice(i, 1); c.empty(); });
on('GET', '/store/account/payment-methods', (c) => c.json(cards));
on('PUT', '/store/account/payment-methods/{id}/default', (c) => { cards = cards.map((k) => ({ ...k, isDefault: k.id === c.params.id })); c.empty(); });
on('DELETE', '/store/account/payment-methods/{id}', (c) => { cards = cards.filter((k) => k.id !== c.params.id); c.empty(); });
on('GET', '/store/account/warranties', (c) => c.json(warranties));
on('POST', '/store/account/warranties', (c) => { const w = { id: randomUUID(), productName: 'Registered product', serialNumber: c.body.serialNumber, active: true, statusLabel: 'Active' }; warranties.push(w); c.json(w); });
on('POST', '/store/account/loyalty/redeem', (c) => { points -= c.body.perkId === 'k2' ? 2500 : 500; c.empty(); });

// ---- admin
on('GET', '/admin/system/status', (c) => c.json({ environmentLabel: 'US-East Live Prod', nodeId: 'us-east-a1', syncHealthPercent: 99.98, cluster: { label: 'Cluster Synchronized', detail: 'All 4 fulfillment nodes operational' }, timezone: 'UTC-05:00', alerts: [{ id: 'a1', title: `${ORDERS.filter((o) => o.status === 'on_hold').length} orders on fraud hold`, detail: 'Review before dispatch', route: '/admin/orders?status=hold' }, { id: 'a2', title: '18 SKUs below safety stock', detail: 'Reorder recommended', route: '/admin/inventory?status=low' }] }));
on('GET', '/admin/analytics/overview', (c) => { const range = c.q.get('range') ?? '30d'; const k = { '7d': 0.25, '30d': 1, '90d': 2.9, ytd: 9 }[range] ?? 1; c.json({ range, rangeLabel: { '7d': 'Last 7 Days', '30d': 'Last 30 Days', '90d': 'Last 90 Days', ytd: 'Year to date' }[range], comparedToLabel: 'vs. Prior Period', revenue: { value: round2(284920.5 * k), delta: delta(14.2, 'percent', 'positive', { comparedTo: 'vs prev period' }), sparkline: [20, 16, 18, 10, 12, 3] }, conversion: { rate: 3.82, delta: delta(0.42), desktopRate: 4.1, mobileRate: 3.2 }, aov: { value: 118.4, delta: delta(6.8, 'currency', 'positive', { secondaryPercent: 6.1 }), target: 110 }, backlog: { count: ORDERS.filter((o) => ['pending', 'ready_to_pack'].includes(o.status)).length, expeditedLabel: `${ORDERS.filter((o) => o.priority === 'express').length} Expedited 2-Day` }, funnel: [{ key: 'v', label: 'Store Visits', icon: 'public', count: Math.round(142850 * k), widthPercent: 100 }, { key: 'c', label: 'Cart Adds', icon: 'add_shopping_cart', count: Math.round(18430 * k), rateLabel: '12.9%', widthPercent: 45 }, { key: 'k', label: 'Checkout Initiated', icon: 'credit_card', count: Math.round(6200 * k), rateLabel: '33.6%', widthPercent: 22 }, { key: 'o', label: 'Orders Placed', icon: 'verified_user', count: Math.round(5450 * k), rateLabel: '87.9% of intent', widthPercent: 18 }], cartRecovery: { title: 'Cart Recovery Bot', detail: '420 emails sent today (28.4% open)', active: true } }); });
on('GET', '/admin/analytics/revenue', (c) => c.json(series(c.q.get('range') ?? '30d')));
on('GET', '/admin/analytics/export', (c) => csv(c.res, 'revenue.csv', ['date', 'gross', 'net'], series(c.q.get('range') ?? '30d').points.map((p) => [p.date, p.gross, p.net])));
// orders
on('GET', '/admin/orders/summary', (c) => c.json({ pendingFulfillment: { count: ORDERS.filter((o) => ['pending', 'ready_to_pack'].includes(o.status)).length, note: 'Avg 1.4h' }, expressPriority: { count: ORDERS.filter((o) => o.priority === 'express').length, note: 'Cutoff 45m' }, fraudReview: { count: ORDERS.filter((o) => o.status === 'on_hold').length, note: 'Hold Ops' }, readyToShip: { count: ORDERS.filter((o) => FILTERS.ready_to_ship.includes(o.status)).length, note: 'Carrier sweep 16:00' }, gatewaySyncedAt: iso(1) }));
on('GET', '/admin/orders/label-options', (c) => c.json({ formats: [{ code: '4x6', label: '4 × 6 in (Standard thermal)' }, { code: 'a4', label: 'A4 sheet' }], stations: [{ code: 'z1', label: 'Zebra ZP-500 (Dock A)' }, { code: 'z2', label: 'Zebra ZP-500 (Dock B)' }] }));
on('POST', '/admin/orders/labels/batch', (c) => { (c.body.orderIds ?? []).forEach((id) => { const o = ORDERS.find((x) => x.id === id); if (o && o.status === 'ready_to_pack') { o.status = 'awaiting_carrier'; o.statusLabel = STATUS_LABEL.awaiting_carrier; } }); c.json({}); });
on('GET', '/admin/orders/export', (c) => csv(c.res, 'orders.csv', ['number', 'customer', 'status', 'total'], ORDERS.map((o) => [o.number, o.customer.name, o.status, o.total])));
on('GET', '/admin/orders', (c) => {
  const t = (c.q.get('q') ?? '').toLowerCase(); const st = c.q.get('status');
  let list = ORDERS.filter((o) => !t || o.number.toLowerCase().includes(t) || o.customer.name.toLowerCase().includes(t) || o.customer.email.toLowerCase().includes(t) || o.items.some((l) => l.sku.toLowerCase().includes(t)));
  if (st && FILTERS[st]) list = list.filter((o) => FILTERS[st].includes(o.status));
  c.json({ ...paginate(list, c.q), counts: orderCounts() });
});
on('GET', '/admin/orders/{id}/label-preview', (c) => { const o = ORDERS.find((x) => x.id === c.params.id); return o ? c.json({ orderId: o.id, orderNumber: o.number, carrierLabel: o.carrier.name, weightLabel: `${(1 + o.itemCount * 0.6).toFixed(1)}kg` }) : c.fail(404, 'Order not found'); });
on('POST', '/admin/orders/{id}/label', (c) => { const o = ORDERS.find((x) => x.id === c.params.id); if (!o) return c.fail(404, 'Order not found'); o.status = 'awaiting_carrier'; o.statusLabel = STATUS_LABEL.awaiting_carrier; c.json({ orderId: o.id, orderNumber: o.number, carrierLabel: o.carrier.name, weightLabel: `${(1 + o.itemCount * 0.6).toFixed(1)}kg` }); });
const setStatus = (status) => (c) => { const o = ORDERS.find((x) => x.id === c.params.id); if (!o) return c.fail(404, 'Order not found'); o.status = status; o.statusLabel = STATUS_LABEL[status] ?? pretty(status); c.empty(); };
on('POST', '/admin/orders/{id}/hold', setStatus('on_hold')); on('POST', '/admin/orders/{id}/release', setStatus('ready_to_pack')); on('POST', '/admin/orders/{id}/void', setStatus('cancelled'));
on('GET', '/admin/orders/{id}/invoice', (c) => doc(c.res, 'invoice.txt', `INVOICE ${c.params.id}`)); on('GET', '/admin/orders/{id}/fraud-dossier', (c) => doc(c.res, 'dossier.txt', `FRAUD DOSSIER ${c.params.id}`));
// inventory
const invAll = () => PRODUCTS.map(invItem);
on('GET', '/admin/inventory/summary', (c) => { const items = invAll(); const low = items.filter((i) => i.state.code === 'low').length; const out = items.filter((i) => i.state.code === 'out').length; c.json({ totalSkus: { value: items.length, changeLabel: '+4.2% MoM', hubsLabel: 'Across 3 Distribution Hubs', fillRateLabel: '99.2% Fill Rate' }, safetyBreach: { count: low, stockoutLabel: 'Estimated stockout: < 4.8 days' }, critical: { count: out, shareLabel: `${((out / items.length) * 100).toFixed(1)}%`, revenueImpacted: round2(out * 3570) }, inTransit: { value: 48200, inboundLabel: '9 Docking Inbound', nextArrivalLabel: 'Next arrival: Reno DC (Today 16:00)', reference: 'ASN-8820' } }); });
on('GET', '/admin/inventory/hubs', (c) => c.json({ targetMaxPercent: 85, routingNote: 'Automated routing rules direct new orders to the least saturated hub.', hubs }));
on('GET', '/admin/inventory/inbound', (c) => c.json({ activeCount: 14, items: [{ id: 's1', reference: 'PO-2026-881', supplier: 'Apex Audio', location: 'Reno Dock Bay 4', detail: '600 Units', status: 'unloading', statusLabel: 'Unloading' }, { id: 's2', reference: 'PO-2026-912', supplier: 'Optics Tech', location: 'Columbus Gate B', detail: 'ETA 18:30', status: 'in_transit', statusLabel: 'In-Transit' }, { id: 's3', reference: 'PO-2026-915', supplier: 'Volt Systems', location: 'Dallas Gate A', detail: 'ETA Tomorrow', status: 'in_transit', statusLabel: 'In-Transit' }] }));
on('GET', '/admin/inventory/alerts', (c) => c.json(invAll().filter((i) => i.state.code === 'low').sort((a, b) => a.available - b.available).slice(0, Number(c.q.get('limit')) || 3).map((i) => ({ id: i.id, name: i.name, icon: 'devices', remaining: i.available, leadTimeLabel: `Lead time: ${int(3, 12)} days` }))));
on('GET', '/admin/inventory/items/{id}/movements', (c) => c.json(Array.from({ length: 6 }, (_, i) => ({ id: `m${i}`, occurredAt: iso(60 * 6 * (i + 1)), hubName: hubs[i % 3].name, delta: i % 2 ? -int(1, 12) : int(5, 60), reason: i % 2 ? 'Order fulfilled' : 'Inbound receipt', actor: i % 2 ? 'system' : 'Omar Haddad' }))));
on('GET', '/admin/inventory/items', (c) => {
  const t = (c.q.get('q') ?? '').toLowerCase(); let items = invAll();
  const counts = { all: items.length, in_stock: items.filter((i) => ['optimal', 'inbound'].includes(i.state.code)).length, low: items.filter((i) => i.state.code === 'low').length, out: items.filter((i) => i.state.code === 'out').length, restock_scheduled: items.filter((i) => i.state.code === 'inbound').length };
  if (t) items = items.filter((i) => i.name.toLowerCase().includes(t) || i.sku.toLowerCase().includes(t));
  if (c.q.get('hubId')) items = items.filter((i) => i.allocations.some((a) => a.hubId === c.q.get('hubId')));
  if (c.q.get('classId')) items = items.filter((i) => productById(i.id).category.slug === c.q.get('classId'));
  const st = c.q.get('status'); if (st && st !== 'all') items = items.filter((i) => ({ in_stock: ['optimal', 'inbound'], low: ['low'], out: ['out'], restock_scheduled: ['inbound'] }[st] ?? []).includes(i.state.code));
  c.json({ ...paginate(items, c.q), counts, hubs: hubs.map((h) => ({ id: h.id, name: h.name.split(' (')[0] })), classes: CATEGORIES.map((k) => ({ id: k.slug, name: k.name })), syncLabel: 'Auto-Sync 60s' });
});
on('POST', '/admin/inventory/items/{id}/adjust', (c) => { stockOverride.set(c.params.id, Number(c.body.newQuantity)); c.empty(); });
on('POST', '/admin/inventory/purchase-orders', (c) => c.json({ reference: `PO-2026-${int(1000, 9999)}` }));
on('POST', '/admin/inventory/transfers', (c) => c.empty()); on('POST', '/admin/inventory/items/safety-min', (c) => c.empty());
on('POST', '/admin/inventory/import', (c) => c.json({ imported: 42 }));
on('GET', '/admin/inventory/export', (c) => csv(c.res, 'inventory.csv', ['sku', 'name', 'available'], invAll().map((i) => [i.sku, i.name, i.available])));
// customers
const segCount = (s) => (s === 'all' ? CUSTOMERS.length : CUSTOMERS.filter((x) => x.segment.code === s).length);
on('GET', '/admin/customers/summary', (c) => c.json({ active: { value: 14820, delta: delta(8.4), windowLabel: 'Active > 30d window', verifiedLabel: '94.2% verified' }, lifetimeValue: { value: 418.5, delta: delta(24.1, 'currency'), cohortLabel: 'Cohort: 2023-2026', ordersPerYearLabel: '3.8 orders/yr' }, churnRisk: { percent: 2.1, delta: delta(-0.4, 'percent', 'positive'), thresholdLabel: 'Threshold > 90d inactive', flaggedLabel: `${segCount('churn_risk')} flags` }, vipShare: { percent: 18.4, delta: delta(2.3), contributionLabel: 'GMV Contribution', gmvShareLabel: '61.9% total' }, segments: [{ code: 'all', label: 'All Customers', count: segCount('all') }, { code: 'vip', label: 'VIP High-Spenders', count: segCount('vip') }, { code: 'repeat', label: 'Repeat Buyers', count: segCount('repeat') }, { code: 'churn_risk', label: 'Churn Risk', count: segCount('churn_risk') }, { code: 'new', label: 'New (Last 30 Days)', count: segCount('new') }] }));
on('GET', '/admin/customers/export', (c) => csv(c.res, 'customers.csv', ['code', 'name', 'email', 'spend'], CUSTOMERS.map((x) => [x.code, x.name, x.email, x.lifetimeSpend])));
on('GET', '/admin/customers', (c) => {
  const t = (c.q.get('q') ?? '').toLowerCase(); const seg = c.q.get('segment'); let list = CUSTOMERS.filter((x) => (!seg || seg === 'all' || x.segment.code === seg) && (!t || x.name.toLowerCase().includes(t) || x.email.includes(t) || x.code.toLowerCase().includes(t)));
  const sort = c.q.get('sort') ?? 'gmv_desc'; list = [...list].sort({ gmv_desc: (a, b) => b.lifetimeSpend - a.lifetimeSpend, recent_orders: (a, b) => new Date(b.lastActiveAt) - new Date(a.lastActiveAt), aov_desc: (a, b) => b.aov - a.aov, churn_desc: (a, b) => (b.segment.code === 'churn_risk') - (a.segment.code === 'churn_risk') }[sort]);
  c.json(paginate(list, c.q));
});
on('GET', '/admin/customers/{id}', (c) => { const x = CUSTOMERS.find((k) => k.id === c.params.id); if (!x) return c.fail(404, 'Customer not found'); const mine = ORDERS.filter((o) => o.customer.id === x.id).slice(0, 3); c.json({ id: x.id, code: x.code, name: x.name, email: x.email, verified: x.verified, tier: { label: x.segment.label, tone: x.segment.tone }, ordersCount: x.orders, lifetimeSpend: x.lifetimeSpend, rfm: { scoreLabel: '5 - 5 - 4 (Top 1%)', recency: { value: '12m', grade: 5 }, frequency: { value: String(x.orders), grade: x.orders > 30 ? 5 : 3 }, monetary: { value: `$${(x.lifetimeSpend / 1000).toFixed(1)}k`, grade: 4 } }, recentOrders: mine.map((o) => ({ number: o.number, total: o.total, summary: o.items.map((l) => `${l.quantity}x ${l.name}`).join(', '), status: pretty(o.status), icon: 'shopping_bag', placedAtLabel: new Date(o.placedAt).toLocaleDateString(), fulfilledBy: 'NJ-Hub' })), tickets: [{ id: 'TCK-4109', subject: 'Address Correction Request', status: 'Resolved', quote: 'Needed to redirect shipping before noon dispatch.', agent: 'Sarah J.', responseTime: '4 mins' }], csatPercent: 100, manager: { role: 'Dedicated Ops Specialist', name: 'Marcus Vance', tierLabel: 'Tier 1 Priority' } }); });
on('POST', '/admin/customers', (c) => { const x = { ...CUSTOMERS[1], id: `cu${CUSTOMERS.length}`, code: `CUST-${98214 - CUSTOMERS.length}`, name: c.body.name, email: c.body.email, orders: 0, lifetimeSpend: 0, aov: 0, segment: { code: 'new', label: 'New', tone: 'regular', icon: 'fiber_new' }, lastActiveAt: iso(1) }; CUSTOMERS.unshift(x); c.json({ id: x.id, code: x.code, name: x.name, email: x.email, verified: false, tier: { label: 'New', tone: 'regular' }, ordersCount: 0, lifetimeSpend: 0, rfm: { scoreLabel: '—', recency: { value: '—', grade: 1 }, frequency: { value: '0', grade: 1 }, monetary: { value: '$0', grade: 1 } }, recentOrders: [], tickets: [] }); });
on('POST', '/admin/customers/{id}/store-credit', (c) => c.empty()); on('POST', '/admin/customers/{id}/emails', (c) => c.empty());
on('POST', '/admin/customers/{id}/tier-upgrade', (c) => { const x = CUSTOMERS.find((k) => k.id === c.params.id); if (x) x.segment = { ...x.segment, code: 'vip', label: 'VIP Gold', tone: 'vip' }; c.json({ id: x.id, code: x.code, name: x.name, email: x.email, verified: true, tier: { label: 'VIP Gold', tone: 'vip' }, ordersCount: x.orders, lifetimeSpend: x.lifetimeSpend, rfm: { scoreLabel: '5 - 5 - 5', recency: { value: '2d', grade: 5 }, frequency: { value: String(x.orders), grade: 5 }, monetary: { value: '$—', grade: 5 } }, recentOrders: [], tickets: [] }); });
// finance
on('GET', '/admin/finance/overview', (c) => { const f = fxn(c.q); const p = PERIODS.find((x) => x.code === c.q.get('period')) ?? PERIODS[0]; c.json({ currency: c.q.get('currency') ?? 'USD', period: p.code, periods: PERIODS, periodLabel: p.label, compareLabel: p.compareLabel, complianceLabel: 'GAAP & IFRS Compliant | FY2026 Audit Ready', ledgerMode: 'Accrual Basis (GAAP)', kpis: { netProfit: { value: round2(842190.4 * f), delta: delta(12.4, 'percent', 'positive', { comparedTo: p.compareLabel }), marginPercent: 18.4, targetPercent: 16 }, gmv: { value: round2(4580000 * f), delta: delta(9.1, 'percent', 'positive', { comparedTo: p.compareLabel }), orders: 38420, aov: round2(119.2 * f) }, opex: { value: round2(1284000 * f), delta: delta(3.2, 'percent', 'negative', { comparedTo: p.compareLabel }), monthlyBurn: round2(428000 * f), runwayLabel: 'Runway: 14.2 mo' }, payouts: { value: round2(3920000 * f), cadenceLabel: 'Daily Sync', escrowHold: round2(142000 * f), reconciledPercent: 99.82 } }, closing: { signedLabel: 'Q3 2026 Books Closed & Signed Off', detail: 'Signed by the Controller on Oct 12', nextHardCloseLabel: 'Jan 12, 2027 18:00 UTC' } }); });
on('GET', '/admin/finance/statements/{type}', (c) => {
  const f = fxn(c.q); const L = (key, label, kind, prior, current, fav = true, pct) => ({ key, label, kind, prior: prior !== undefined ? round2(prior * f) : undefined, current: current !== undefined ? round2(current * f) : undefined, variance: prior !== undefined ? round2((current - prior) * f) : undefined, variancePercent: prior ? round2(((current - prior) / Math.abs(prior)) * 100) : undefined, percentOfRevenue: pct, favorable: fav });
  const type = c.params.type;
  const lines = type === 'cashflow' ? [L('s1', 'Operating activities', 'section'), L('a', 'Cash from customers', 'line', 3900000, 4580000, true, 100), L('b', 'Cash paid to suppliers', 'line', -1800000, -2050000, false, -44.7), L('st', 'Net operating cash', 'subtotal', 2100000, 2530000, true, 55.2), L('t', 'Net change in cash', 'total', 1500000, 1840000, true, 40.2)]
    : type === 'unit-economics' ? [L('s1', 'Per order', 'section'), L('a', 'Average order value', 'line', 112, 119.2, true, 100), L('b', 'COGS', 'line', -52, -54.1, false, -45.4), L('c', 'Shipping & fees', 'line', -18, -19.4, false, -16.3), L('t', 'Contribution margin', 'total', 42, 45.7, true, 38.3)]
    : [L('s1', 'Revenue', 'section'), L('l1', 'Gross Product Sales', 'line', 3900000, 4580000, true, 100), L('l2', 'Refunds & Returns', 'line', -210000, -240000, false, -5.2), L('st', 'Net Revenue', 'subtotal', 3690000, 4340000, true, 94.8), L('s2', 'Costs', 'section'), L('l3', 'Cost of goods sold', 'line', -1900000, -2210000, false, -48.3), L('l4', 'Operating expenses', 'line', -1040000, -1284000, false, -28), L('t', 'Net Profit', 'total', 750000, 842190.4, true, 18.4)];
  c.json({ type, title: { pnl: 'Consolidated Profit & Loss', cashflow: 'Cash Flow Statement', 'unit-economics': 'Unit Economics' }[type], periodLabel: (PERIODS.find((p) => p.code === c.q.get('period')) ?? PERIODS[0]).label, unitLabel: `${c.q.get('currency') ?? 'USD'}, unaudited`, lines, auditHash: 'sha256:9f2c41…a41e' });
});
on('GET', '/admin/finance/trajectory', (c) => { const f = fxn(c.q); c.json({ points: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((label, i) => ({ label, revenue: round2((1.2 + i * 0.28 + (i % 2) * 0.1) * 1e6 * f), opex: round2((0.8 + i * 0.05) * 1e6 * f) })), legend: { revenue: 'Net Revenue', opex: 'OPEX' } }); });
on('GET', '/admin/finance/treasury', (c) => { const f = fxn(c.q); c.json({ liveLabel: 'Live', combined: round2(2840000 * f), accounts: [{ id: 'a', icon: 'account_balance', name: 'Operating Account', detail: 'Chase •• 4821', balance: round2(1840000 * f), caption: 'Available' }, { id: 'b', icon: 'savings', name: 'Tax Reserve', detail: 'HSBC •• 1032', balance: round2(700000 * f), caption: 'Restricted' }, { id: 'c', icon: 'trending_up', name: 'Growth Fund', detail: 'Mercury •• 7710', balance: round2(300000 * f), caption: 'Available' }] }); });
on('GET', '/admin/finance/reconciliation', (c) => { const f = fxn(c.q); c.json({ liveLabel: 'Live', rows: [['Stripe', 'po_1Pxx', 182000, 3, 'reconciled', 'Reconciled'], ['PayPal', 'PP-8821', 42000, 3.5, 'pending_post', 'Pending Post'], ['Apple Pay', 'AP-1190', 61000, 2.9, 'reconciled', 'Reconciled'], ['Klarna', 'KL-0451', 18500, 4.2, 'mismatch', 'Mismatch']].map(([gateway, batchId, g, pct, status, statusLabel], i) => ({ id: `r${i}`, gateway, batchId, grossVolume: round2(g * f), feeAmount: round2(g * pct / 100 * f), feePercent: pct, chargebackHold: round2(g * 0.005 * f), netDisbursed: round2(g * (1 - pct / 100 - 0.005) * f), status, statusLabel })) }); });
on('GET', '/admin/finance/tax-liability', (c) => { const f = fxn(c.q); c.json({ periodLabel: 'Q4', provisionLabel: 'Fully Funded', items: [{ region: 'US', name: 'State Sales Tax (CA)', amount: round2(48210 * f), currency: c.q.get('currency') ?? 'USD', detail: 'Due Jan 20', statusLabel: 'On track', progressPercent: 78 }, { region: 'EU', name: 'VAT (DE)', amount: round2(18400 * f), currency: c.q.get('currency') ?? 'USD', detail: 'Due Jan 10', statusLabel: 'Filing', progressPercent: 45 }] }); });
for (const p of ['reconciliation/auto-match', 'closing-runs', 'period-locks']) on('POST', `/admin/finance/${p}`, (c) => c.empty());
on('GET', '/admin/finance/export', (c) => csv(c.res, 'finance.csv', ['line', 'value'], [['net_profit', 842190.4]]));
// settings
on('GET', '/admin/settings/overview', (c) => c.json({ webhookIngress: { percent: 99.9, label: 'Healthy', detail: `${settings.webhooks.length} endpoints` }, gatewayEndpoints: { label: `${settings.gateways.filter((g) => g.enabled).length}/${settings.gateways.length}`, status: 'Live', detail: 'Stripe, PayPal' }, taxEngine: { label: `${settings.nexus.length} Regions`, scope: 'US + EU', detail: 'Auto-rates' }, accessPolicy: { percent: 100, status: '2FA', detail: 'RBAC enforced' }, clusterLabel: 'us-east-a1' }));
on('GET', '/admin/settings/payments', (c) => c.json({ gateways: settings.gateways, wallets: settings.wallets, payoutRules: settings.payoutRules, payoutDescription: 'Split every settlement across your accounts automatically.', safetyLock: 'Minimum operating balance lock: $50,000', latency: { points: [5, 4, 6, 3, 4, 2, 3, 2], averageLabel: 'Avg 182ms', uptimeLabel: '99.99% uptime' } }));
on('GET', '/admin/settings/shipping', (c) => c.json({ carriers: settings.carriers, dispatchRules: settings.dispatchRules }));
on('GET', '/admin/settings/taxes', (c) => c.json({ nexus: settings.nexus, profile: settings.taxProfile }));
on('GET', '/admin/team', (c) => c.json(settings.team));
on('GET', '/admin/settings/developer', (c) => c.json({ webhooks: settings.webhooks, tokens: settings.tokens, rateLimits: [{ id: 'rl1', label: 'API requests / min', usageLabel: '412 / 1,000', percent: 41, note: 'Resets every minute' }, { id: 'rl2', label: 'Webhook deliveries / h', usageLabel: '8,900 / 10,000', percent: 89, note: 'Consider upgrading' }] }));
on('PATCH', '/admin/settings', (c) => {
  for (const [id, v] of Object.entries(c.body.gateways ?? {})) Object.assign(settings.gateways.find((g) => g.id === id) ?? {}, v);
  for (const [id, v] of Object.entries(c.body.wallets ?? {})) Object.assign(settings.wallets.find((g) => g.id === id) ?? {}, v);
  for (const [id, v] of Object.entries(c.body.carriers ?? {})) Object.assign(settings.carriers.find((g) => g.id === id) ?? {}, v);
  Object.assign(settings.taxProfile, c.body.taxProfile ?? {}); c.empty();
});
on('POST', '/admin/settings/taxes/nexus', (c) => { settings.nexus.push({ id: randomUUID(), jurisdiction: c.body.jurisdiction, status: 'Pending', rate: '—', filing: 'Quarterly' }); c.empty(); });
on('POST', '/admin/team/invitations', (c) => { const m = { id: randomUUID(), name: c.body.email.split('@')[0], email: c.body.email, roleLabel: c.body.roleCode, twoFactor: 'Pending', lastSeenLabel: 'Invited' }; settings.team.push(m); c.json(m); });
on('POST', '/admin/webhooks', (c) => { const w = { id: randomUUID(), method: 'POST', url: c.body.url, deliverabilityLabel: 'New', triggers: c.body.triggers, signature: 'HMAC-SHA256' }; settings.webhooks.push(w); c.json(w); });
on('DELETE', '/admin/api-tokens/{id}', (c) => { settings.tokens = settings.tokens.filter((t) => t.id !== c.params.id); c.empty(); });

// ---------------------------------------------------------------- server
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith(`${BASE}/_img/`)) {
    const l = url.searchParams.get('l') ?? ''; const h = Number(url.searchParams.get('h') ?? 210);
    return send(res, 200, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},55%,92%)"/><stop offset="1" stop-color="hsl(${(h + 40) % 360},45%,78%)"/></linearGradient></defs><rect width="400" height="400" fill="url(#g)"/><circle cx="200" cy="170" r="70" fill="hsl(${h},40%,30%)" opacity=".85"/><rect x="120" y="260" width="160" height="14" rx="7" fill="hsl(${h},40%,30%)" opacity=".5"/><text x="200" y="330" font-family="sans-serif" font-size="22" font-weight="700" text-anchor="middle" fill="hsl(${h},40%,22%)">${l.replace(/[<&>]/g, '')}</text></svg>`, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' });
  }
  if (!url.pathname.startsWith(BASE)) return send(res, 404, 'Mock API only. Use /api/v1/*');
  const path = url.pathname.slice(BASE.length) || '/';
  const ck = cookies(req); const setCookies = [];
  let cid = ck.cid; if (!cid) { cid = randomUUID(); setCookies.push(`cid=${cid}; Path=/; HttpOnly; SameSite=Lax`); }
  setCookies.push('XSRF-TOKEN=mock; Path=/; SameSite=Lax');
  const user = sessions.get(ck.sid) ?? null;
  const body = ['POST', 'PUT', 'PATCH'].includes(req.method) ? (req.headers['content-type']?.startsWith('multipart') ? (req.resume(), {}) : await readBody(req)) : {};
  const respond = (status, payload, headers = {}) => send(res, status, payload, { 'Set-Cookie': setCookies, ...headers });
  const route = routes.find((r) => r.method === req.method && r.re.test(path));
  if (!route) return respond(404, { status: 404, title: 'Not found', detail: `${req.method} ${path} is not part of the API.` });
  if (path.startsWith('/admin') && user?.role !== 'admin') return respond(user ? 403 : 401, { status: user ? 403 : 401, title: user ? 'Forbidden' : 'Unauthorized', detail: 'Admin session required.' });
  const ctx = {
    res, q: url.searchParams, body, user, cid, params: route.re.exec(path).groups ?? {},
    json: (v) => respond(200, v), empty: () => respond(204), fail: (s, title, detail) => respond(s, { status: s, title, detail }),
    need: () => (user ? true : (respond(401, { status: 401, title: 'Unauthorized', detail: 'Please sign in.' }), false)),
    login: (u) => { const sid = randomUUID(); sessions.set(sid, u); setCookies.push(`sid=${sid}; Path=/; HttpOnly; SameSite=Lax`); },
    logout: () => { sessions.delete(ck.sid); setCookies.push('sid=; Path=/; Max-Age=0'); },
  };
  // route helpers write through `respond` (so cookies are attached); doc()/csv() use res directly
  ctx.res = { writeHead: (s, h) => res.writeHead(s, { 'Set-Cookie': setCookies, ...h }), end: (b) => res.end(b) };
  await sleep(path.startsWith('/store/products') && !path.endsWith('/reviews') ? DELAY : Math.min(DELAY, 120));
  try { route.handler(ctx); } catch (e) { console.error(e); respond(500, { status: 500, title: 'Mock server error', detail: String(e.message) }); }
}).listen(PORT, () => console.log(`Mock API  http://localhost:${PORT}${BASE}   (admin: admin@demo.com · customer: customer@demo.com · any password · MOCK_DELAY=${DELAY}ms)`));
