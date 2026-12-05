import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { StoreConfigService } from '@core/config/store-config.service';
import { errorMessage } from '@core/http/api.interceptors';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-md mx-auto px-gutter py-space-xl">
      <form [formGroup]="form" (ngSubmit)="submit()" class="bg-surface-container-lowest rounded-2xl shadow-sm p-space-lg flex flex-col gap-space-md">
        <div>
          <span class="font-label-code text-label-code text-secondary font-bold uppercase tracking-wider">{{ config.storeName() }}</span>
          <h1 class="font-headline-lg text-headline-lg font-bold text-primary mt-1">{{ register() ? 'Create your account' : 'Welcome back' }}</h1>
        </div>
        @if (error(); as e) { <div class="rounded bg-error-container text-on-error-container px-space-sm py-space-xs font-body-md" role="alert">{{ e }}</div> }
        @if (register()) {
          <label class="flex flex-col gap-1 font-label-code text-label-code text-on-surface-variant">Full name<input formControlName="name" autocomplete="name" class="h-10 px-space-sm rounded-xl bg-surface-container-low text-on-surface focus:outline-none focus:ring-1 focus:ring-primary" /></label>
        }
        <label class="flex flex-col gap-1 font-label-code text-label-code text-on-surface-variant">Email<input type="email" formControlName="email" autocomplete="username" class="h-10 px-space-sm rounded-xl bg-surface-container-low text-on-surface focus:outline-none focus:ring-1 focus:ring-primary" /></label>
        <label class="flex flex-col gap-1 font-label-code text-label-code text-on-surface-variant">Password<input type="password" formControlName="password" [autocomplete]="register() ? 'new-password' : 'current-password'" class="h-10 px-space-sm rounded-xl bg-surface-container-low text-on-surface focus:outline-none focus:ring-1 focus:ring-primary" /></label>
        <button type="submit" [disabled]="busy() || !valid()" class="h-11 rounded-xl bg-primary text-on-primary font-body-md font-semibold hover:bg-primary-container disabled:opacity-50">{{ busy() ? 'Please wait…' : register() ? 'Create account' : 'Sign in' }}</button>
        <button type="button" class="font-body-md text-primary hover:underline" (click)="register.set(!register())">{{ register() ? 'I already have an account' : 'Create a new account' }}</button>
      </form>
    </div>
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly config = inject(StoreConfigService);
  protected readonly register = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  protected valid(): boolean {
    const f = this.form.controls;
    return f.email.valid && f.password.valid && (!this.register() || f.name.value.trim().length > 1);
  }

  protected submit(): void {
    if (!this.valid() || this.busy()) return;
    this.busy.set(true);
    this.error.set(null);
    const v = this.form.getRawValue();
    const request = this.register() ? this.auth.register({ name: v.name, email: v.email, password: v.password }) : this.auth.login({ email: v.email, password: v.password }, 'customer');
    request.subscribe({
      next: () => void this.router.navigateByUrl(this.route.snapshot.queryParamMap.get('returnUrl') ?? '/account'),
      error: (e) => { this.error.set(errorMessage(e, 'Sign-in failed')); this.busy.set(false); },
    });
  }
}
