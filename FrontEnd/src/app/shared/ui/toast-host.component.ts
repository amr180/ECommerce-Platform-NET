import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-toast-host',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fixed bottom-4 left-16 z-[100] flex flex-col gap-space-sm w-[22rem] max-w-[calc(100vw-2rem)]" aria-live="polite">
      @for (t of toasts.toasts(); track t.id) {
        <div
          class="flex items-start gap-space-sm rounded-xl bg-inverse-surface text-inverse-on-surface p-space-md shadow-[0_20px_25px_-5px_rgba(15,23,42,0.1),0_8px_10px_-6px_rgba(15,23,42,0.05)]"
          role="status"
        >
          <span
            class="material-symbols-outlined text-[20px] shrink-0"
            [class.text-secondary-fixed]="t.tone === 'success'"
            [class.text-error-container]="t.tone === 'error'"
            [class.text-primary-fixed-dim]="t.tone === 'info'"
            >{{ t.tone === 'success' ? 'check_circle' : t.tone === 'error' ? 'error' : 'info' }}</span
          >
          <div class="flex-1 min-w-0">
            <div class="font-title-md text-body-md">{{ t.title }}</div>
            @if (t.message) {
              <div class="font-body-sm text-body-sm opacity-80">{{ t.message }}</div>
            }
            @if (t.actionRoute) {
              <a [routerLink]="t.actionRoute" class="font-label-code text-label-code text-secondary-fixed underline">{{ t.actionLabel }}</a>
            }
          </div>
          <button type="button" class="opacity-70 hover:opacity-100" (click)="toasts.dismiss(t.id)" aria-label="Dismiss">
            <span class="material-symbols-outlined text-[1rem]">close</span>
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastHostComponent {
  protected readonly toasts = inject(ToastService);
}
