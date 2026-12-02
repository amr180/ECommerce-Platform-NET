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
