import type {
  NewsCategory,
  NewsroomArticle,
  NewsroomNotification,
  NewsroomUser,
} from '../types/news';

// Vite exposes only variables that start with VITE_
function normalizeApiBaseUrl(rawUrl?: string): string {
  const trimmed = rawUrl?.trim().replace(/\/+$/, '');
  if (!trimmed) return 'http://localhost:3000/api';
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

const API_BASE_URL = normalizeApiBaseUrl(
  import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL,
);

// Start DNS + TLS handshake to the API origin as early as possible
if (typeof document !== 'undefined') {
  try {
    const apiOrigin = new URL(API_BASE_URL).origin;
    if (apiOrigin && apiOrigin !== window.location.origin) {
      const existing = document.head.querySelector(`link[rel="preconnect"][href="${apiOrigin}"]`);
      if (!existing) {
        const link = document.createElement('link');
        link.rel = 'preconnect';
        link.href = apiOrigin;
        link.crossOrigin = 'anonymous';
        document.head.appendChild(link);
      }
    }
  } catch {
    // Ignore invalid URL in non-standard environments
  }
}

const TOKEN_KEY = 'daily_bharat_api_token';
const CACHED_USER_KEY = 'mathura_today_cached_user';
const PUBLIC_CACHE_KEY = 'mathura_today_public_cache';
const WORKSPACE_CACHE_PREFIX = 'mathura_today_workspace_cache_';

export interface CachedWorkspacePayload {
  categories: NewsCategory[];
  articles: NewsroomArticle[];
  users: NewsroomUser[];
  notifications: NewsroomNotification[];
}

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

function compactArticleForStorage(art: NewsroomArticle): NewsroomArticle {
  return {
    ...art,
    featuredImage:
      art.featuredImage?.startsWith('data:') && art.featuredImage.length > 150_000
        ? ''
        : art.featuredImage,
    additionalImages: [],
    videoUrl: art.videoUrl?.startsWith('data:') ? undefined : art.videoUrl,
  };
}

function compactUserForStorage(user: NewsroomUser): NewsroomUser {
  return {
    ...user,
    profileImage:
      user.profileImage?.startsWith('data:') && user.profileImage.length > 100_000
        ? undefined
        : user.profileImage,
  };
}

export function getApiToken(): string | null {
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setApiToken(token: string | null): void {
  if (token) {
    window.localStorage.setItem(TOKEN_KEY, token);
    return;
  }
  const previousUser = getCachedUser();
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(CACHED_USER_KEY);
  if (previousUser?.id) {
    window.localStorage.removeItem(`${WORKSPACE_CACHE_PREFIX}${previousUser.id}`);
  }
}

export function getCachedUser(): NewsroomUser | null {
  try {
    const raw = window.localStorage.getItem(CACHED_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as NewsroomUser;
  } catch {
    return null;
  }
}

export function setCachedUser(user: NewsroomUser | null): void {
  if (user) {
    try {
      window.localStorage.setItem(CACHED_USER_KEY, JSON.stringify(compactUserForStorage(user)));
    } catch {
      // Ignore storage quota errors for optional cache
    }
  } else {
    window.localStorage.removeItem(CACHED_USER_KEY);
  }
}

export function getCachedPublicData(): { categories: NewsCategory[]; articles: NewsroomArticle[] } | null {
  try {
    const raw = window.localStorage.getItem(PUBLIC_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { categories?: NewsCategory[]; articles?: NewsroomArticle[] };
    if (!Array.isArray(parsed.categories) || !Array.isArray(parsed.articles)) return null;
    return { categories: parsed.categories, articles: parsed.articles };
  } catch {
    return null;
  }
}

export function setCachedPublicData(
  categories: NewsCategory[],
  articles: NewsroomArticle[],
): void {
  try {
    const compactArticles = articles.slice(0, 40).map(compactArticleForStorage);
    window.localStorage.setItem(
      PUBLIC_CACHE_KEY,
      JSON.stringify({ categories, articles: compactArticles }),
    );
  } catch {
    // Ignore storage quota errors for optional cache
  }
}

export function getCachedWorkspaceData(userId?: string | null): CachedWorkspacePayload | null {
  if (!userId) return null;
  try {
    const raw = window.localStorage.getItem(`${WORKSPACE_CACHE_PREFIX}${userId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedWorkspacePayload>;
    if (!Array.isArray(parsed.articles) || !Array.isArray(parsed.categories)) return null;
    return {
      categories: parsed.categories,
      articles: parsed.articles,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
    };
  } catch {
    return null;
  }
}

export function setCachedWorkspaceData(
  userId: string | undefined | null,
  payload: CachedWorkspacePayload,
): void {
  if (!userId) return;
  try {
    window.localStorage.setItem(
      `${WORKSPACE_CACHE_PREFIX}${userId}`,
      JSON.stringify({
        categories: payload.categories,
        articles: payload.articles.slice(0, 100).map(compactArticleForStorage),
        users: payload.users.slice(0, 200).map(compactUserForStorage),
        notifications: payload.notifications.slice(0, 100),
      }),
    );
  } catch {
    // Ignore storage quota errors for optional cache
  }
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
              const errPath = 'path' in item && item.path ? `${String(item.path)}: ` : '';
              return `${errPath}${String(item.message)}`;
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
