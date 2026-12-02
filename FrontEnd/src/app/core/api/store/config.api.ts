import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { StoreConfig } from '../../models';
import { ApiClient } from '../api-client';

@Injectable({ providedIn: 'root' })
export class ConfigApi {
  private readonly api = inject(ApiClient);
  get(): Observable<StoreConfig> {
    return this.api.get<StoreConfig>('/config');
  }
}
