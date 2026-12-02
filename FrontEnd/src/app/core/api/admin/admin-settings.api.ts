import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  DeveloperSettings,
  InviteMemberRequest,
  NexusRequest,
  PaymentSettings,
  RegisterWebhookRequest,
  SettingsOverview,
  SettingsPatch,
  ShippingSettings,
  TaxSettings,
  TeamMember,
  WebhookEndpoint,
} from '../../models';
import { ApiClient } from '../api-client';

@Injectable({ providedIn: 'root' })
export class AdminSettingsApi {
  private readonly api = inject(ApiClient);

  overview(): Observable<SettingsOverview> {
    return this.api.get('/admin/settings/overview');
  }
  payments(): Observable<PaymentSettings> {
    return this.api.get('/admin/settings/payments');
  }
  shipping(): Observable<ShippingSettings> {
    return this.api.get('/admin/settings/shipping');
  }
  taxes(): Observable<TaxSettings> {
    return this.api.get('/admin/settings/taxes');
  }
  team(): Observable<TeamMember[]> {
    return this.api.get('/admin/team');
  }
  developer(): Observable<DeveloperSettings> {
    return this.api.get('/admin/settings/developer');
  }

  /** "Save & Deploy Changes" — one atomic patch for everything edited on the page. */
  save(patch: SettingsPatch): Observable<void> {
    return this.api.patch('/admin/settings', patch);
  }
  addNexus(request: NexusRequest): Observable<void> {
    return this.api.post('/admin/settings/taxes/nexus', request);
  }
  inviteMember(request: InviteMemberRequest): Observable<TeamMember> {
    return this.api.post('/admin/team/invitations', request);
  }
  registerWebhook(request: RegisterWebhookRequest): Observable<WebhookEndpoint> {
    return this.api.post('/admin/webhooks', request);
  }
  revokeToken(id: string): Observable<void> {
    return this.api.delete(`/admin/api-tokens/${id}`);
  }
}
