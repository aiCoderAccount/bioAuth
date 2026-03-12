import type { User, CredentialInfo, ApiResult } from '../types/auth.js';

const BASE = '/api';

async function fetchJson<T>(
  path: string,
  options?: RequestInit
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(`${BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      ...options,
    });

    const body = await res.json() as T | { error: string };

    if (!res.ok) {
      const errBody = body as { error: string };
      return { ok: false, error: errBody.error ?? `HTTP ${res.status}` };
    }

    return { ok: true, data: body as T };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
  }
}

export async function getRegistrationOptions(username: string) {
  return fetchJson<Record<string, unknown>>('/registration/options', {
    method: 'POST',
    body: JSON.stringify({ username }),
  });
}

export async function verifyRegistration(response: unknown) {
  return fetchJson<{ verified: boolean }>('/registration/verify', {
    method: 'POST',
    body: JSON.stringify(response),
  });
}

export async function getAuthenticationOptions(username?: string) {
  return fetchJson<Record<string, unknown>>('/authentication/options', {
    method: 'POST',
    body: JSON.stringify({ username }),
  });
}

export async function verifyAuthentication(response: unknown) {
  return fetchJson<{ verified: boolean }>('/authentication/verify', {
    method: 'POST',
    body: JSON.stringify(response),
  });
}

export async function getMe() {
  return fetchJson<{ user: User; credentials: CredentialInfo[] }>('/user/me');
}

export async function logout() {
  return fetchJson<{ success: boolean }>('/user/logout', { method: 'POST' });
}

export async function deleteCredential(id: string) {
  return fetchJson<{ success: boolean }>(`/user/credentials/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
