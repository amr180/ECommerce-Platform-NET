import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, firstValueFrom, of, tap } from 'rxjs';
import { ApiClient } from '../api/api-client';
import { LoginRequest, RegisterRequest, SessionUser, UserRole } from '../models';

/**
 * Cookie based session (HttpOnly cookie issued by the API) — no token is ever visible to JavaScript.
 * The signal `user` is the single source of truth for "who is logged in".
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiClient);
  private readonly router = inject(Router);

  private readonly _user = signal<SessionUser | null>(null);
  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => this._user() !== null);
  readonly isAdmin = computed(() => this._user()?.role === 'admin');

  /** Called once at bootstrap so guards know the session state before the first navigation. */
  restoreSession(): Promise<void> {
    return firstValueFrom(
      this.api.get<SessionUser>('/auth/me').pipe(
        tap((u) => this._user.set(u)),
        catchError(() => of(null)),
      ),
    ).then(() => undefined);
  }

  login(request: LoginRequest, area: UserRole): Observable<SessionUser> {
    return this.api.post<SessionUser>(`/auth/login?area=${area}`, request).pipe(tap((u) => this._user.set(u)));
  }

  register(request: RegisterRequest): Observable<SessionUser> {
    return this.api.post<SessionUser>('/auth/register', request).pipe(tap((u) => this._user.set(u)));
  }

  logout(): void {
    const wasAdmin = this.isAdmin();
    this.api.post('/auth/logout').pipe(catchError(() => of(null))).subscribe(() => {
      this._user.set(null);
      void this.router.navigateByUrl(wasAdmin ? '/admin/login' : '/');
    });
  }

  handleExpiredSession(): void {
    const wasAdmin = this.isAdmin();
    this._user.set(null);
    const url = this.router.url;
    if (url.includes('/login')) return;
    void this.router.navigate([wasAdmin || url.startsWith('/admin') ? '/admin/login' : '/login'], {
      queryParams: { returnUrl: url },
    });
  }
}
