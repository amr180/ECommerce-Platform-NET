# ApexStore — Angular storefront + admin console

Angular 22 (standalone components, signals, new control flow, `rxResource`) port of the 11 Stitch screens.

* **Two separated areas**, lazy-loaded, each with its own shell, routes and guards:
  * `/` storefront (customer) — home/catalog, product, cart & checkout, tracking, account
  * `/admin` back office — dashboard, orders, inventory, customers, finance, settings
* **Shared data layer** (`src/app/core`): one set of models + API services used by both areas, so an order placed in the storefront is the same `Order` the admin sees.
* **No mock data inside the app.** Every number/text comes from the API described in [`API.md`](./API.md). Screens show skeleton / empty / error states until a backend answers. For local testing there is a separate fake backend in `mock-server/` (see below) — it is not part of the Angular bundle.
* **No external URLs.** Fonts (Hanken Grotesk, JetBrains Mono, Material Symbols) are bundled from npm; Tailwind is compiled locally (no CDN); images come from the API (a neutral inline placeholder is used when missing).
* **Responsive**: admin sidebar becomes a drawer below `lg`, tables scroll inside their cards, grids collapse; tested at 390 / 768 / 1440 px.

## Run

```bash
npm install
npm run dev          # fake backend (:5000) + Angular (:4200) together  → http://localhost:4200
```

* Sign in with **any password**: `admin@demo.com` → admin console (`/admin`), any other email (e.g. `customer@demo.com`) → customer area.
* Coupon to try in the cart: `APEX20`.
* The fake backend (`mock-server/`) implements every endpoint of `API.md` with in-memory data: 240 products, 90 orders, 150 customers, stock, cart, wishlist… State is shared between areas — an order placed at the checkout shows up in `/admin/orders` and lowers the stock. Restart it to reset. `MOCK_DELAY=0 npm run mock` removes the artificial latency (default 250 ms, so skeletons are visible).
* When your real .NET API is ready, run only `npm start` and point `proxy.conf.json` at it.

Separate commands:

```bash
npm start            # Angular only — /api is proxied to http://localhost:5000 (proxy.conf.json)
npm run mock         # fake backend only
npm run build        # production build in dist/
```

Change the proxy target in `proxy.conf.json`. In production serve `dist/apex-commerce/browser` behind a reverse proxy that forwards `/api` to the backend and falls back to `index.html` for SPA routes.

## Structure

```
src/app
├── core/                    # no UI — shared by both areas
│   ├── api/                 #   ApiClient + one data-access service per resource
│   │   ├── store/           #   customer-facing endpoints
│   │   └── admin/           #   back-office endpoints
│   ├── auth/                #   session (cookie), guards: customerGuard / adminGuard / guestGuard
│   ├── config/              #   StoreConfigService (branding, currency, navigation…)
│   ├── http/                #   interceptors (credentials, RFC 7807 errors, 401 handling)
│   ├── models/              #   DTO interfaces = API contract (mirrored in API.md)
│   └── state/               #   CartStore, WishlistStore
├── shared/                  # reusable UI: pipes (money, num, delta, timeAgo), directives, badge, paginator,
│                            #   avatar, charts (sparkline, revenue chart), toast + dialog services
├── admin/                   # layout/ (shell + drawer), auth/, dashboard/, orders/, inventory/, customers/, finance/, settings/
│   └── <feature>/           #   <feature>.page.ts (smart container) + ui/ (presentational components)
└── storefront/              # layout/ (header, footer), auth/, home/, product/, cart/, tracking/, account/
```

Rules: `admin` and `storefront` never import each other; both import only `@core/*` and `@shared/*`
(path aliases in `tsconfig.json`). Page containers own data (`rxResource`) and URL state (filters/pagination are query params);
components under `ui/` only receive inputs and emit outputs.

## Performance

* **Infinite product list** (`storefront/home/product-feed.ts` + `InfiniteScrollDirective`): 12 products per request, the next page is fetched when the user is ~700 px from the end, one request at a time, duplicates dropped, a new filter/sort/search cancels the in-flight request and starts over.
* Off-screen product cards are not rendered (`content-visibility: auto`); images are lazy (`loading="lazy"`, async decoding) except the hero / main product photo (`priority`).
* Below-the-fold home sections load on viewport (`@defer`); all feature areas are lazy routes; every component is `OnPush` with signals.

## Design system

`tailwind.config.js` contains the tokens of the "Precision Operations" design system (colors, spacing, radius, typography) exactly as in the Stitch export.

## Notes for the backend team

* Card data: the checkout calls `POST /store/payments/tokenize`; for production replace it with the payment gateway's hosted fields (see API.md).
* The "Express checkout" drawer of the product design was replaced by *add to cart → checkout*, to keep one checkout flow.
* The live map of the tracking design was not ported (it needs a maps provider); the courier card shows distance/stops from `TrackingDetails.courier`.
