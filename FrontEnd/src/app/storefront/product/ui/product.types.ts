import type { ObservedValueOf } from 'rxjs';
import type { CatalogApi } from '@core/api/store/catalog.api';

/** Product shape, derived from the API so it never drifts from the backend model. */
export type ProductDetail = ObservedValueOf<ReturnType<CatalogApi['product']>>;
