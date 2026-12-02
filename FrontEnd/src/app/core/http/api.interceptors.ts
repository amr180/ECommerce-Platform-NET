import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { API_BASE_URL } from '../api/api-client';
import { AuthService } from '../auth/auth.service';
import { ApiError } from '../models';

/** Sends the session cookie (and the XSRF header Angular adds) on every call to our API. */
export const credentialsInterceptor: HttpInterceptorFn = (req, next) => {
  const base = inject(API_BASE_URL);
  return next(req.url.startsWith(base) ? req.clone({ withCredentials: true }) : req);
};

/** Normalises every failure to an `ApiError` (RFC 7807) and reacts to expired sessions. */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  return next(req).pipe(
    catchError((err: unknown) => {
      if (!(err instanceof HttpErrorResponse)) return throwError(() => err);
      if (err.status === 401 && !req.url.includes('/auth/')) auth.handleExpiredSession();
      return throwError(() => toApiError(err));
    }),
  );
};

export function toApiError(err: HttpErrorResponse): ApiError {
  const body = err.error as Partial<ApiError> | null;
  const offline = err.status === 0;
  return {
    status: err.status,
    title: body?.title ?? (offline ? 'Cannot reach the server' : err.statusText || 'Request failed'),
    detail: body?.detail ?? (offline ? 'Check your connection or that the API is running.' : undefined),
    errors: body?.errors,
  };
}

export function errorMessage(err: unknown, fallback = 'Something went wrong'): string {
  const e = err as Partial<ApiError> | undefined;
  if (e?.errors) {
    const first = Object.values(e.errors)[0]?.[0];
    if (first) return first;
  }
  return e?.detail ?? e?.title ?? fallback;
}
