import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, firstValueFrom, of, tap } from 'rxjs';
import { ConfigApi } from '../api/store/config.api';
import { StoreConfig } from '../models';

/** Holds the public store configuration (branding, currency, navigation, footer copy …). */
@Injectable({ providedIn: 'root' })
export class StoreConfigService {
  private readonly api = inject(ConfigApi);
  private readonly _config = signal<StoreConfig | null>(null);

  readonly config = this._config.asReadonly();
  readonly storeName = computed(() => this._config()?.storeName ?? '');
  readonly currency = computed(() => this._config()?.currency ?? 'USD');
  readonly locale = computed(() => this._config()?.locale ?? 'en-US');

  load(): Promise<void> {
    return firstValueFrom(
      this.api.get().pipe(
        tap((c) => this._config.set(c)),
        catchError(() => of(null)),
      ),
    ).then(() => undefined);
  }
}
