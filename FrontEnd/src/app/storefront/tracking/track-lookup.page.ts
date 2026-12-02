import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-track-lookup-page',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-xl mx-auto px-gutter py-space-xl">
      <form [formGroup]="form" (ngSubmit)="go()" class="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-md">
        <div>
          <span class="font-label-code text-label-code text-secondary font-bold uppercase tracking-wider">Live tracking portal</span>
          <h1 class="font-headline-lg text-headline-lg font-bold text-primary mt-1">Track your order</h1>
          <p class="font-body-md text-on-surface-variant mt-1">Enter your order number and the email or phone used at checkout.</p>
        </div>
        <label class="flex flex-col gap-1 font-label-code text-label-code text-on-surface-variant">Order number
          <input formControlName="number" class="h-10 px-space-sm rounded-lg bg-surface-container-low text-on-surface focus:outline-none focus:ring-1 focus:ring-primary" autocomplete="off" />
        </label>
        <label class="flex flex-col gap-1 font-label-code text-label-code text-on-surface-variant">Email or phone
          <input formControlName="contact" class="h-10 px-space-sm rounded-lg bg-surface-container-low text-on-surface focus:outline-none focus:ring-1 focus:ring-primary" autocomplete="email" />
        </label>
        <button type="submit" [disabled]="form.invalid" class="h-11 rounded-lg bg-primary text-on-primary font-body-md font-semibold hover:bg-primary-container disabled:opacity-50">Find my order →</button>
      </form>
    </div>
  `,
})
export class TrackLookupPage {
  private readonly router = inject(Router);
  protected readonly form = inject(FormBuilder).nonNullable.group({ number: ['', Validators.required], contact: ['', Validators.required] });

  protected go(): void {
    const { number, contact } = this.form.getRawValue();
    void this.router.navigate(['/orders', number.trim().replace(/^#/, ''), 'tracking'], { queryParams: { contact: contact.trim() } });
  }
}
