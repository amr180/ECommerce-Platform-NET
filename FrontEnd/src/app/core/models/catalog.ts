import { Page } from './common';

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
