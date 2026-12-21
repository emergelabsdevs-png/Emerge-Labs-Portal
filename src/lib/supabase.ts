import type { CloudState } from '../types';

const SB_URL = 'https://vhtreoqgcfnemfygjkix.supabase.co';
const SB_KEY = 'sb_publishable_vcr6Ekdu0_emGSCuxmnXdA_JO5rQCyS';

const TOKEN_STORAGE_KEY = 'emerge_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export async function rpc<T = unknown>(name: string, args: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(`${SB_URL}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: {
      apikey: SB_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
  });
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  if (!res.ok) {
    const errMsg =
      typeof data === 'object' && data && 'message' in data
        ? String((data as { message: unknown }).message)
        : 'Database error';
    throw new Error(errMsg);
  }
  return data as T;
}

export async function fetchCloudState(token: string | null): Promise<CloudState> {
  return rpc<CloudState>('get_state', { p_token: token });
}

export function formatFriendlyError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || 'Something went wrong');
  if (/Failed to fetch|NetworkError|Load failed/i.test(raw)) {
    return 'No connection. Check your internet and try again.';
  }
  return raw;
}
