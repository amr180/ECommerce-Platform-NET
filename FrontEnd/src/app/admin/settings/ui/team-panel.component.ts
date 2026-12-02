import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TeamMember } from '@core/models';
import { AvatarComponent, EmptyStateComponent } from '@shared/ui';

@Component({
  selector: 'app-team-panel',
  imports: [AvatarComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <div class="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
      <div class="px-space-lg py-space-md flex items-center justify-between gap-space-sm flex-wrap">
        <div>
          <h3 class="font-title-md text-title-md font-bold text-on-surface">Role-Based Access Control (RBAC)</h3>
          <p class="font-body-sm text-body-sm text-on-surface-variant">Manage member permissions, audit trails and 2FA enforcement.</p>
        </div>
        <button type="button" class="px-space-md py-space-xs bg-primary text-on-primary hover:bg-primary-container font-body-md font-medium rounded-lg" (click)="invite.emit()">+ Invite Member</button>
      </div>
      @if (members()?.length) {
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr class="bg-surface-container-low/60 text-on-surface-variant font-label-code text-[11px] uppercase tracking-wider">
                <th class="py-2 px-space-lg font-semibold">Member</th><th class="py-2 px-space-sm font-semibold">Role</th><th class="py-2 px-space-sm font-semibold">2FA</th><th class="py-2 px-space-lg font-semibold">Last seen</th>
              </tr>
            </thead>
            <tbody class="font-body-md divide-y divide-surface-container">
              @for (m of members(); track m.id) {
                <tr class="hover:bg-surface-container-low/40 transition-colors">
                  <td class="py-2.5 px-space-lg">
                    <div class="flex items-center gap-space-sm">
                      <app-avatar class="w-8 h-8" [name]="m.name" [src]="m.avatarUrl" />
                      <div><div class="font-semibold text-on-surface leading-none">{{ m.name }}</div><div class="font-body-sm text-on-surface-variant mt-1">{{ m.email }}</div></div>
                    </div>
                  </td>
                  <td class="py-2.5 px-space-sm"><span class="px-2 py-0.5 rounded-full bg-surface-container text-on-surface font-label-code text-[10px] font-semibold uppercase">{{ m.roleLabel }}</span></td>
                  <td class="py-2.5 px-space-sm text-on-surface-variant">{{ m.twoFactor }}</td>
                  <td class="py-2.5 px-space-lg text-on-surface-variant">{{ m.lastSeenLabel }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <app-empty-state icon="group" title="No team members yet" />
      }
    </div>
  `,
})
export class TeamPanelComponent {
  readonly members = input<TeamMember[] | undefined>();
  readonly invite = output<void>();
}
