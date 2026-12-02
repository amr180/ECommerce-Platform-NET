// Deterministic fake data for local testing. NOT part of the Angular bundle.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const R = rng(20260101);
export const rand = (a, b) => a + R() * (b - a);
export const int = (a, b) => Math.floor(rand(a, b + 1));
export const pick = (arr) => arr[Math.floor(R() * arr.length)];
export const round2 = (n) => Math.round(n * 100) / 100;
export const iso = (minutesAgo = 0) => new Date(Date.now() - minutesAgo * 60000).toISOString();

export const CATEGORIES = [
  { slug: 'audio', name: 'Audio & Acoustics', nouns: ['Wireless ANC Headphones', 'Studio Earbuds', 'Bluetooth Speaker', 'Soundbar', 'DAC Amplifier', 'Open-Back Headphones'] },
  { slug: 'peripherals', name: 'Peripherals & Controls', nouns: ['Mechanical Keyboard', 'Ergonomic Trackball Mouse', 'Gaming Mouse', 'Macro Pad', 'Wireless Keyboard', 'Vertical Mouse'] },
  { slug: 'workspace', name: 'Workspace Lighting', nouns: ['Studio Lightbar', 'Desk Lamp', 'Monitor Light', 'Ring Light', 'Ambient Panel'] },
  { slug: 'power', name: 'Power & Charging', nouns: ['GaN Charger 100W', 'MagSafe Dock', 'Power Bank 20K', 'Charging Station 3-in-1', 'Travel Adapter'] },
  { slug: 'storage', name: 'Storage & Memory', nouns: ['Portable SSD 1TB', 'NVMe Enclosure', 'Memory Card 256GB', 'Flash Drive 128GB', 'NAS Bay'] },
  { slug: 'cables', name: 'Cables & Adapters', nouns: ['Braided USB-C Cable 2m', 'Thunderbolt 4 Cable', 'HDMI 2.1 Cable', 'Hub 8-in-1', 'DisplayPort Adapter'] },
  { slug: 'smart-home', name: 'Smart Home', nouns: ['Smart Plug', 'Motion Sensor', 'Wi-Fi Camera', 'Smart Bulb Kit', 'Hub Controller'] },
];
const ADJ = ['Aura', 'Nova', 'Veloce', 'Lumina', 'Apex', 'Orbit', 'Vertex', 'Pulse', 'Zenith', 'Atlas', 'Helix', 'Onyx', 'Quanta', 'Nimbus'];
const SUFFIX = ['Pro', 'Max', 'Lite', 'Studio', 'Air', 'X', 'Elite', 'Core', 'Plus', 'S'];
const COLORS = [['Obsidian Slate', '#091426'], ['Lunar Silver', '#d3e4fe'], ['Forest', '#1b3b36'], ['Sand', '#d9c9a8'], ['Crimson', '#9b2c2c'], ['Ocean', '#2b6cb0']];
const HUES = { audio: 215, peripherals: 160, workspace: 40, power: 280, storage: 190, cables: 10, 'smart-home': 120 };

export const imgUrl = (id, label, hue) => `/api/v1/_img/${id}.svg?l=${encodeURIComponent(label)}&h=${hue}`;

export const PRODUCTS = Array.from({ length: 240 }, (_, i) => {
  const cat = CATEGORIES[i % CATEGORIES.length];
  const name = `${pick(ADJ)} ${pick(cat.nouns)} ${pick(SUFFIX)}`;
  const price = round2(int(19, 389) + 0.99 * (R() > 0.5 ? 1 : 0) - (R() > 0.5 ? 0.99 : 0));
  const onSale = R() > 0.55;
  const stock = R() > 0.93 ? 0 : R() > 0.8 ? int(1, 5) : int(8, 220);
  const colors = [...COLORS].sort(() => R() - 0.5).slice(0, int(2, 4));
  const rating = round2(rand(3.8, 5)); 
  return {
    id: `p${i + 1}`,
    slug: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${i + 1}`,
    sku: `APX-${cat.slug.slice(0, 2).toUpperCase()}${String(1000 + i)}`,
    name,
    imageUrl: imgUrl(`p${i + 1}`, name.split(' ').slice(0, 2).join(' '), HUES[cat.slug]),
    price,
    compareAtPrice: onSale ? round2(price * rand(1.15, 1.6)) : undefined,
    rating: Math.min(5, Math.round(rating * 10) / 10),
    reviewCount: int(12, 2400),
    stockQty: stock,
    stockLabel: stock === 0 ? 'Out of stock' : stock <= 5 ? `Only ${stock} left!` : stock <= 20 ? `${stock} units ready` : 'In stock',
    stockTone: stock <= 5 ? 'critical' : stock <= 20 ? 'good' : 'neutral',
    inStock: stock > 0,
    badge: R() > 0.8 ? pick(['⚡ Best Seller', '🔥 Selling Fast', '⭐ Staff Pick', 'New Edition']) : undefined,
    category: { slug: cat.slug, name: cat.name },
    variants: colors.map(([n, hex], k) => ({ id: `p${i + 1}v${k}`, name: n, colorHex: hex, stockQty: stock, stockLabel: stock ? `${stock} in stock` : 'Sold out' })),
    attributes: [],
    _sold: int(10, 9000),
  };
});
export const productById = (id) => PRODUCTS.find((p) => p.id === id);
export const toSummary = (p) => { const { _sold, ...rest } = p; return rest; };

export const FIRST = ['Marcus', 'Elena', 'Klaus', 'Sora', 'Amara', 'Julian', 'Priya', 'Omar', 'Lucia', 'Daniel', 'Mei', 'Hassan', 'Sofia', 'Noah', 'Aisha', 'Liam', 'Yara', 'Tomás'];
export const LAST = ['Chen', 'Alvarez', 'Lindner', 'Ohmori', 'Okafor', 'Park', 'Nair', 'Haddad', 'Rossi', 'Kim', 'Zhang', 'Ali', 'Costa', 'Vance', 'Khan', 'Murphy', 'Fahmy', 'Silva'];
const CITIES = [['San Jose', 'US', 'United States'], ['London', 'GB', 'United Kingdom'], ['Berlin', 'DE', 'Germany'], ['Tokyo', 'JP', 'Japan'], ['Cairo', 'EG', 'Egypt'], ['Toronto', 'CA', 'Canada'], ['Zurich', 'CH', 'Switzerland'], ['Austin', 'US', 'United States']];
const STATUS = [['ready_to_pack', 'Ready to Pick'], ['in_transit', 'In Transit (DHL)'], ['pending', 'Pending'], ['awaiting_carrier', 'Awaiting Carrier'], ['out_for_delivery', 'Out for Delivery'], ['delivered', 'Delivered'], ['on_hold', 'Fraud Review'], ['returned', 'Returned']];
export const STATUS_LABEL = Object.fromEntries(STATUS);
export const DEMO_CUSTOMER = { id: 'cu0', name: 'Alex Vance', email: 'customer@demo.com' };

export const CUSTOMERS = Array.from({ length: 150 }, (_, i) => {
  const name = i === 0 ? DEMO_CUSTOMER.name : `${pick(FIRST)} ${pick(LAST)}`;
  const orders = int(1, 60);
  const aov = round2(rand(40, 480));
  const seg = orders > 35 ? 'vip' : R() > 0.9 ? 'churn_risk' : orders < 3 ? 'new' : 'repeat';
  return {
    id: `cu${i}`, code: `CUST-${98214 - i}`, name,
    email: i === 0 ? DEMO_CUSTOMER.email : `${name.toLowerCase().replace(/[^a-z]+/g, '.')}${i}@example.com`,
    verified: R() > 0.08,
    segment: { code: seg, label: { vip: 'VIP Gold', repeat: 'Repeat Buyer', churn_risk: 'Churn Risk', new: 'New' }[seg], tone: seg === 'vip' ? 'vip' : seg === 'churn_risk' ? 'risk' : 'regular', icon: { vip: 'diamond', repeat: 'repeat', churn_risk: 'warning', new: 'fiber_new' }[seg] },
    orders, lifetimeSpend: round2(orders * aov), aov,
    gateway: { icon: 'credit_card', label: pick(['Stripe (Amex)', 'Stripe (Visa)', 'PayPal', 'Apple Pay']) },
    lastActiveAt: iso(int(5, 60 * 24 * (seg === 'churn_risk' ? 120 : 30))),
  };
});

export const ORDERS = [];
const mkOrder = (i, customer, status, placedAgo, items) => {
  const [city, cc, country] = pick(CITIES);
  const lines = items.map(({ p, qty }) => ({ productId: p.id, slug: p.slug, name: p.name, sku: p.sku, imageUrl: p.imageUrl, variantLabel: p.variants[0]?.name, options: p.variants[0]?.name ? `Color: ${p.variants[0].name}` : undefined, quantity: qty, unitPrice: p.price, lineTotal: round2(p.price * qty) }));
  const subtotal = round2(lines.reduce((s, l) => s + l.lineTotal, 0));
  return {
    id: `o${i}`, number: `APX-${98000 + i}`, placedAt: iso(placedAgo), status, statusLabel: STATUS_LABEL[status] ?? status,
    priority: R() > 0.85 ? 'express' : 'standard',
    payment: { gatewayLabel: pick(['Stripe', 'Apple Pay', 'PayPal', 'Credit Card']), statusLabel: 'Paid', verified: status !== 'on_hold' },
    risk: status === 'on_hold' ? { level: 'high', score: int(70, 95), label: 'AVS Mismatch' } : { level: 'low', score: int(2, 20), label: 'Low Risk' },
    customer: { id: customer.id, name: customer.name, email: customer.email },
    itemCount: lines.reduce((s, l) => s + l.quantity, 0), items: lines,
    destination: { city, region: undefined, countryName: country, countryCode: cc },
    carrier: { name: pick(['DHL Express Int.', 'FedEx Priority', 'UPS Ground']), icon: pick(['flight', 'local_shipping']), trackingNumber: status === 'pending' ? undefined : String(int(10 ** 9, 10 ** 10 - 1)), trackingUrl: 'https://example.com/track' },
    subtotal, shipping: 0, tax: round2(subtotal * 0.048), total: round2(subtotal * 1.048), paidWith: 'Visa •••• 4242',
  };
};
for (let i = 0; i < 90; i++) {
  const customer = i < 6 ? CUSTOMERS[0] : CUSTOMERS[int(1, CUSTOMERS.length - 1)];
  const status = i < 2 ? 'out_for_delivery' : STATUS[int(0, STATUS.length - 1)][0];
  const items = Array.from({ length: int(1, 3) }, () => ({ p: PRODUCTS[int(0, 60)], qty: int(1, 2) }));
  ORDERS.push(mkOrder(i, customer, status, 20 + i * 95, items));
}
export const newOrder = (customer, items, total) => {
  const o = mkOrder(ORDERS.length + 500, customer, 'pending', 1, items);
  o.id = `o${ORDERS.length + 500}`; o.number = `APX-${98000 + ORDERS.length + 500}`; o.total = total ?? o.total; o.statusLabel = 'Pending';
  ORDERS.unshift(o); return o;
};
