import { Injectable, signal } from '@angular/core';

export interface FormField {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'email' | 'textarea' | 'select' | 'checkbox';
  value?: string | number | boolean;
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  min?: number;
}

export type FormValues = Record<string, string | number | boolean>;

export interface InfoRow {
  primary: string;
  secondary?: string;
  trailing?: string;
}

export interface DialogRequest {
  kind: 'prompt' | 'confirm' | 'form' | 'info';
  fields?: FormField[];
  rows?: InfoRow[];
  title: string;
  message?: string;
  label?: string;
  initial?: string;
  multiline?: boolean;
  confirmLabel: string;
  danger?: boolean;
  resolve: (value: string | boolean | FormValues | null) => void;
}

/** Promise based replacement for window.prompt / window.confirm (rendered by <app-dialog-host>). */
@Injectable({ providedIn: 'root' })
export class DialogService {
  readonly current = signal<DialogRequest | null>(null);

  prompt(opts: { title: string; message?: string; label?: string; initial?: string; multiline?: boolean; confirmLabel?: string }): Promise<string | null> {
    return new Promise((resolve) =>
      this.current.set({
        kind: 'prompt',
        title: opts.title,
        message: opts.message,
        label: opts.label,
        initial: opts.initial ?? '',
        multiline: opts.multiline,
        confirmLabel: opts.confirmLabel ?? 'Confirm',
        resolve: (v) => resolve(v as string | null),
      }),
    );
  }

  confirm(opts: { title: string; message?: string; confirmLabel?: string; danger?: boolean }): Promise<boolean> {
    return new Promise((resolve) =>
      this.current.set({
        kind: 'confirm',
        title: opts.title,
        message: opts.message,
        confirmLabel: opts.confirmLabel ?? 'Confirm',
        danger: opts.danger,
        resolve: (v) => resolve(v === true),
      }),
    );
  }

  /** Multi-field form dialog. Resolves with the typed values, or null when cancelled. */
  form(opts: { title: string; message?: string; fields: FormField[]; confirmLabel?: string }): Promise<FormValues | null> {
    return new Promise((resolve) =>
      this.current.set({
        kind: 'form',
        title: opts.title,
        message: opts.message,
        fields: opts.fields,
        confirmLabel: opts.confirmLabel ?? 'Save',
        resolve: (v) => resolve(v as unknown as FormValues | null),
      }),
    );
  }

  /** Read-only list (e.g. movement history). */
  info(opts: { title: string; message?: string; rows: InfoRow[] }): Promise<void> {
    return new Promise((resolve) =>
      this.current.set({ kind: 'info', title: opts.title, message: opts.message, rows: opts.rows, confirmLabel: 'Close', resolve: () => resolve() }),
    );
  }

  close(value: string | boolean | FormValues | null): void {
    const req = this.current();
    this.current.set(null);
    req?.resolve(value as never);
  }
}
