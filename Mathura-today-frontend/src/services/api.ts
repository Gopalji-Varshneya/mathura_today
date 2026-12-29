// Vite exposes only variables that start with VITE_
function normalizeApiBaseUrl(rawUrl?: string): string {
  const trimmed = rawUrl?.trim().replace(/\/+$/, '');
  if (!trimmed) return 'http://localhost:3000/api';
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

const API_BASE_URL = normalizeApiBaseUrl(
  import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL,
);

const TOKEN_KEY = 'daily_bharat_api_token';

export interface ApiErrorPayload {
  message?: string;
  code?: string;
  details?: unknown;
}

export class ApiError extends Error {
  code?: string;
  status: number;
  details?: unknown;

  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function getApiToken(): string | null {
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setApiToken(token: string | null): void {
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  authenticated = true,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData) && !headers.has('content-type')) {
    headers.set('content-type', 'application/json');
  }

  const token = getApiToken();
  if (authenticated && token) headers.set('authorization', `Bearer ${token}`);

  const normalizedPath = path.startsWith('/api/')
    ? path.slice(4)
    : path === '/api'
      ? ''
      : path;

  const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
    ...options,
    headers,
  });

  if (response.status === 204) return undefined as T;

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const payload = body?.error as ApiErrorPayload | undefined;
    const detailText = Array.isArray(payload?.details)
      ? payload.details
          .map((item) => {
            if (item && typeof item === 'object' && 'message' in item) {
              const path = 'path' in item && item.path ? `${String(item.path)}: ` : '';
              return `${path}${String(item.message)}`;
            }
            return '';
          })
          .filter(Boolean)
          .join('; ')
      : '';
    throw new ApiError(
      detailText
        ? `${payload?.message || `API error ${response.status}`} (${detailText})`
        : payload?.message || `API error ${response.status}`,
      response.status,
      payload?.code,
      payload?.details,
    );
  }
  return body as T;
}
