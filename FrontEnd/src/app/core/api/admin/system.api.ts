import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { SystemStatus } from '../../models';
import { ApiClient } from '../api-client';

@Injectable({ providedIn: 'root' })
export class SystemApi {
  private readonly api = inject(ApiClient);
  status(): Observable<SystemStatus> {
    return this.api.get('/admin/system/status');
  }
}
