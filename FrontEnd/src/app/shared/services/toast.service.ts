import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  title: string;
  message?: string;
  tone: 'success' | 'error' | 'info';
  actionLabel?: string;
  actionRoute?: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private seq = 0;
  readonly toasts = signal<Toast[]>([]);

  success(title: string, message?: string, action?: { label: string; route: string }): void {
    this.push({ title, message, tone: 'success', actionLabel: action?.label, actionRoute: action?.route });
  }
  error(title: string, message?: string): void {
    this.push({ title, message, tone: 'error' }, 6000);
  }
  info(title: string, message?: string): void {
    this.push({ title, message, tone: 'info' });
  }
  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  private push(toast: Omit<Toast, 'id'>, ttl = 4000): void {
    const id = ++this.seq;
    this.toasts.update((list) => [...list, { ...toast, id }]);
    setTimeout(() => this.dismiss(id), ttl);
  }
}
