import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { AdminSettingsApi } from '@core/api/admin/admin-settings.api';
import { errorMessage } from '@core/http/api.interceptors';
import { SettingsPatch } from '@core/models';
import { DialogService } from '@shared/services/dialog.service';
import { ToastService } from '@shared/services/toast.service';
import { ErrorStateComponent, SkeletonComponent } from '@shared/ui';
import { SystemStatusStore } from '../layout/system-status.store';
import { DeveloperPanelComponent } from './ui/developer-panel.component';
import { PaymentsPanelComponent } from './ui/payments-panel.component';
import { SettingsHeaderComponent, SettingsKpisComponent, SettingsTab, SettingsTabsComponent } from './ui/settings-chrome.component';
import { ShippingPanelComponent } from './ui/shipping-panel.component';
import { TaxesPanelComponent } from './ui/taxes-panel.component';
import { TeamPanelComponent } from './ui/team-panel.component';

/** Merge helper: nested records are merged one level deep so several toggles can sit in the same draft. */
function mergePatch(a: SettingsPatch, b: SettingsPatch): SettingsPatch {
  const out: Record<string, unknown> = { ...a };
  for (const [key, value] of Object.entries(b)) {
    out[key] = { ...((out[key] as object) ?? {}), ...(value as object) };
    for (const [k, v] of Object.entries(value as Record<string, object>)) {
      if (v && typeof v === 'object') (out[key] as Record<string, object>)[k] = { ...((a as Record<string, Record<string, object>>)[key]?.[k] ?? {}), ...v };
    }
  }
  return out as SettingsPatch;
}

@Component({
  selector: 'app-settings-page',
  imports: [
    SettingsHeaderComponent,
    SettingsKpisComponent,
    SettingsTabsComponent,
    PaymentsPanelComponent,
    ShippingPanelComponent,
    TaxesPanelComponent,
    TeamPanelComponent,
    DeveloperPanelComponent,
    ErrorStateComponent,
    SkeletonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './settings.page.html',
})
export class SettingsPage {
  private readonly api = inject(AdminSettingsApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly dialogs = inject(DialogService);
  protected readonly status = inject(SystemStatusStore).status;

  readonly tabParam = input<string | undefined>(undefined, { alias: 'tab' });
  protected readonly tab = computed<SettingsTab>(() => (this.tabParam() as SettingsTab | undefined) ?? 'payments');

  protected readonly draft = signal<SettingsPatch>({});
  protected readonly dirty = computed(() => Object.keys(this.draft()).length > 0);
  protected readonly saving = signal(false);

  protected readonly overview = rxResource({ stream: () => this.api.overview() });
  // only the visible tab is fetched
  protected readonly payments = rxResource({ params: () => (this.tab() === 'payments' ? true : undefined), stream: () => this.api.payments() });
  protected readonly shipping = rxResource({ params: () => (this.tab() === 'shipping' ? true : undefined), stream: () => this.api.shipping() });
  protected readonly taxes = rxResource({ params: () => (this.tab() === 'taxes' ? true : undefined), stream: () => this.api.taxes() });
  protected readonly team = rxResource({ params: () => (this.tab() === 'team' ? true : undefined), stream: () => this.api.team() });
  protected readonly developer = rxResource({ params: () => (this.tab() === 'developer' ? true : undefined), stream: () => this.api.developer() });

  protected setTab(t: SettingsTab): void {
    void this.router.navigate([], { queryParams: { tab: t === 'payments' ? null : t }, queryParamsHandling: 'merge' });
  }

  protected apply(patch: SettingsPatch): void {
    this.draft.update((d) => mergePatch(d, patch));
  }
  protected revert(): void {
    this.draft.set({});
    this.toast.info('Changes reverted');
  }
  protected save(): void {
    this.saving.set(true);
    this.api.save(this.draft()).subscribe({
      next: () => {
        this.saving.set(false);
        this.draft.set({});
        this.toast.success('Configuration deployed');
        [this.overview, this.payments, this.shipping, this.taxes].forEach((r) => r.reload());
      },
      error: (e) => {
        this.saving.set(false);
        this.toast.error('Deploy failed', errorMessage(e));
      },
    });
  }

  protected async addNexus(): Promise<void> {
    const v = await this.dialogs.form({ title: 'Add tax jurisdiction', fields: [{ key: 'jurisdiction', label: 'Jurisdiction (e.g. US-TX, DE)', required: true }], confirmLabel: 'Register' });
    if (!v) return;
    this.api.addNexus({ jurisdiction: v['jurisdiction'] as string }).subscribe({
      next: () => { this.toast.success('Jurisdiction registered'); this.taxes.reload(); this.overview.reload(); },
      error: (e) => this.toast.error('Could not register the jurisdiction', errorMessage(e)),
    });
  }
  protected async invite(): Promise<void> {
    const v = await this.dialogs.form({
      title: 'Invite team member',
      fields: [
        { key: 'email', label: 'Work email', type: 'email', required: true },
        { key: 'roleCode', label: 'Role', type: 'select', options: [{ value: 'ops', label: 'Operations' }, { value: 'finance', label: 'Finance' }, { value: 'support', label: 'Support' }, { value: 'admin', label: 'Administrator' }] },
      ],
      confirmLabel: 'Send invite',
    });
    if (!v) return;
    this.api.inviteMember({ email: v['email'] as string, roleCode: v['roleCode'] as string }).subscribe({
      next: () => { this.toast.success('Invitation sent'); this.team.reload(); },
      error: (e) => this.toast.error('Invite failed', errorMessage(e)),
    });
  }
  protected async addWebhook(): Promise<void> {
    const v = await this.dialogs.form({
      title: 'Register webhook endpoint',
      fields: [
        { key: 'url', label: 'HTTPS endpoint URL', required: true },
        { key: 'triggers', label: 'Events (comma separated)', value: 'order.created, order.fulfilled', required: true },
      ],
      confirmLabel: 'Register',
    });
    if (!v) return;
    const triggers = String(v['triggers']).split(',').map((t) => t.trim()).filter(Boolean);
    this.api.registerWebhook({ url: v['url'] as string, triggers }).subscribe({
      next: () => { this.toast.success('Endpoint registered'); this.developer.reload(); },
      error: (e) => this.toast.error('Could not register the endpoint', errorMessage(e)),
    });
  }
  protected async revoke(id: string): Promise<void> {
    if (!(await this.dialogs.confirm({ title: 'Revoke this token?', message: 'Integrations using it stop working immediately.', confirmLabel: 'Revoke', danger: true }))) return;
    this.api.revokeToken(id).subscribe({
      next: () => { this.toast.success('Token revoked'); this.developer.reload(); },
      error: (e) => this.toast.error('Could not revoke the token', errorMessage(e)),
    });
  }
}
