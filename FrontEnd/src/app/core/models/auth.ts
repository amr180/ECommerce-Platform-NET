export type UserRole = 'customer' | 'admin';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  /** Human readable role, e.g. "Lead Ops" */
  roleLabel?: string;
  avatarUrl?: string;
  permissions: string[];
}

export interface LoginRequest {
  email: string;
  password: string;
  remember?: boolean;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}
