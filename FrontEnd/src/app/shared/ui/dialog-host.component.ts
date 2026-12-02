import { ChangeDetectionStrategy, Component, ElementRef, effect, inject, viewChild } from '@angular/core';
import { DialogService, FormValues } from '../services/dialog.service';

const INPUT =
  'w-full h-9 rounded border border-outline-variant bg-surface-container-lowest px-space-sm font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary';

@Component({
  selector: 'app-dialog-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (dialogs.current(); as d) {
      <div class="fixed inset-0 z-[110] flex items-center justify-center p-space-md" (keydown.escape)="dialogs.close(null)">
        <div class="absolute inset-0 bg-[rgba(15,23,42,0.45)] backdrop-blur-[4px]" (click)="dialogs.close(null)"></div>
        <form
          #formEl
          class="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-lg bg-surface-container-lowest p-space-lg shadow-[0_20px_25px_-5px_rgba(15,23,42,0.1),0_8px_10px_-6px_rgba(15,23,42,0.05)]"
          role="dialog"
          aria-modal="true"
          (submit)="$event.preventDefault(); submit(d.kind)"
        >
          <h2 class="font-headline-md text-headline-md text-on-surface">{{ d.title }}</h2>
          @if (d.message) {
            <p class="mt-space-xs font-body-md text-body-md text-on-surface-variant">{{ d.message }}</p>
          }

          @switch (d.kind) {
            @case ('prompt') {
              <div class="mt-space-md">
                @if (d.label) {
                  <label class="block font-label-code text-label-code text-on-surface-variant mb-space-xs">{{ d.label }}</label>
                }
                @if (d.multiline) {
                  <textarea #field name="value" rows="4" class="w-full rounded border border-outline-variant bg-surface-container-lowest p-space-sm font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary" [value]="d.initial ?? ''"></textarea>
                } @else {
                  <input #field name="value" type="text" class="${INPUT}" [value]="d.initial ?? ''" />
                }
              </div>
            }
            @case ('form') {
              <div class="mt-space-md flex flex-col gap-space-sm">
                @for (f of d.fields ?? []; track f.key) {
                  @if (f.type === 'checkbox') {
                    <label class="flex items-center gap-space-sm font-body-md text-body-md text-on-surface">
                      <input type="checkbox" class="rounded accent-primary" [name]="f.key" [checked]="!!f.value" /> {{ f.label }}
                    </label>
                  } @else {
                    <label class="flex flex-col gap-space-xs font-label-code text-label-code text-on-surface-variant">
                      {{ f.label }}
                      @switch (f.type) {
                        @case ('select') {
                          <select [name]="f.key" class="${INPUT}">
                            @for (o of f.options ?? []; track o.value) {
                              <option [value]="o.value" [selected]="o.value === f.value">{{ o.label }}</option>
                            }
                          </select>
                        }
                        @case ('textarea') {
                          <textarea [name]="f.key" rows="3" class="w-full rounded border border-outline-variant bg-surface-container-lowest p-space-sm font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary" [required]="!!f.required" [placeholder]="f.placeholder ?? ''">{{ f.value ?? '' }}</textarea>
                        }
                        @default {
                          <input [name]="f.key" [type]="f.type ?? 'text'" class="${INPUT}" [value]="f.value ?? ''" [required]="!!f.required" [attr.min]="f.min ?? null" [placeholder]="f.placeholder ?? ''" />
                        }
                      }
                    </label>
                  }
                }
              </div>
            }
            @case ('info') {
              <ul class="mt-space-md divide-y divide-surface-container max-h-80 overflow-y-auto">
                @for (r of d.rows ?? []; track $index) {
                  <li class="py-space-sm flex items-start justify-between gap-space-sm">
                    <div class="min-w-0">
                      <div class="font-body-md text-body-md text-on-surface">{{ r.primary }}</div>
                      @if (r.secondary) {
                        <div class="font-body-sm text-body-sm text-on-surface-variant">{{ r.secondary }}</div>
                      }
                    </div>
                    @if (r.trailing) {
                      <div class="font-tabular-data text-body-md text-on-surface shrink-0">{{ r.trailing }}</div>
                    }
                  </li>
                } @empty {
                  <li class="py-space-md text-on-surface-variant font-body-md">Nothing to show.</li>
                }
              </ul>
            }
          }

          <div class="mt-space-lg flex justify-end gap-space-sm">
            @if (d.kind !== 'info') {
              <button type="button" class="h-9 px-space-md rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-body-md hover:bg-surface-container-low" (click)="dialogs.close(null)">Cancel</button>
            }
            <button type="submit" class="h-9 px-space-md rounded font-body-md font-medium" [class]="d.danger ? 'bg-error text-on-error hover:opacity-90' : 'bg-primary text-on-primary hover:bg-primary-container'">{{ d.confirmLabel }}</button>
          </div>
        </form>
      </div>
    }
  `,
})
export class DialogHostComponent {
  protected readonly dialogs = inject(DialogService);
  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('formEl');

  constructor() {
    effect(() => {
      const el = this.formEl()?.nativeElement;
      el?.querySelector<HTMLElement>('input:not([type=checkbox]), textarea, select')?.focus();
    });
  }

  protected submit(kind: string): void {
    const form = this.formEl()?.nativeElement;
    if (!form) return;
    if (kind === 'confirm') return this.dialogs.close(true);
    if (kind === 'info') return this.dialogs.close(null);
    if (!form.reportValidity()) return;
    if (kind === 'prompt') return this.dialogs.close((form.elements.namedItem('value') as HTMLInputElement).value);
    const values: FormValues = {};
    for (const f of this.dialogs.current()?.fields ?? []) {
      const el = form.elements.namedItem(f.key) as HTMLInputElement | null;
      if (!el) continue;
      values[f.key] = f.type === 'checkbox' ? el.checked : f.type === 'number' ? Number(el.value) : el.value;
    }
    this.dialogs.close(values);
  }
}
