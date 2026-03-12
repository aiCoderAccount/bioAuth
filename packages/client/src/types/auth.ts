export interface User {
  readonly id: string;
  readonly username: string;
  readonly createdAt: string;
}

export interface CredentialInfo {
  readonly id: string;
  readonly deviceType: string;
  readonly backedUp: boolean;
  readonly transports: string[];
  readonly createdAt: string;
}

export type AuthStep =
  | 'idle'
  | 'requesting'
  | 'authenticating'
  | 'verifying'
  | 'success'
  | 'error';

export interface ApiError {
  readonly error: string;
  readonly details?: Array<{ field: string; message: string }>;
}

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };
