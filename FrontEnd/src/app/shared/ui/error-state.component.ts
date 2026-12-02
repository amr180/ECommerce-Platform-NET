import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { errorMessage } from '@core/http/api.interceptors';

@Component({
  selector: 'app-error-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center justify-center gap-space-sm rounded-lg border border-error-container bg-surface-container-lowest p-space-lg text-center" role="alert">
      <span class="material-symbols-outlined text-[28px] text-error">cloud_off</span>
      <div class="font-title-md text-title-md text-on-surface">{{ title() }}</div>
      <div class="font-body-md text-body-md text-on-surface-variant max-w-md">{{ message() }}</div>
      <button type="button" class="mt-space-xs h-8 px-space-md rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-body-md hover:bg-surface-container-low" (click)="retry.emit()">Try again</button>
    </div>
  `,
})
export class ErrorStateComponent {
  readonly error = input<unknown>();
  readonly title = input('Could not load this section');
  readonly retry = output<void>();
  protected message(): string {
    return errorMessage(this.error(), 'The server did not answer.');
  }
}
