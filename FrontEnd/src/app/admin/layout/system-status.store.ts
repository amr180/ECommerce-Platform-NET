import { Injectable, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { SystemApi } from '@core/api/admin/system.api';

/** Back-office environment info shared by the shell and the dashboard (loaded once). */
@Injectable({ providedIn: 'root' })
export class SystemStatusStore {
  private readonly api = inject(SystemApi);
  readonly status = rxResource({ stream: () => this.api.status() });
}
