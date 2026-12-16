import "server-only";
import { cookies } from "next/headers";
import { unstable_cache } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { Pagination } from "@/lib/types";

const API_URL = process.env.API_URL ?? "http://localhost:3000";

export type ApiResult<T> =
  | { ok: true; data: T; pagination?: Pagination }
  | { ok: false; status: number; message: string };

// Calls a backend route from a server component, passing on the visitor's
// cookie (if any) so signed-in users get their own view. Returns the raw body.
// The free database sleeps when nobody visits for a few minutes; the first
// requests while it wakes up can fail (500/503) or not answer. Try again up
// to twice so a home page section is not left out for that visit.
const RETRY_DELAYS_MS = [400, 1200];

export async function apiFetch(path: string) {
  const cookieStore = await cookies();
  const cookie = cookieStore.toString();
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(`${API_URL}${path}`, {
        headers: { cookie: cookie },
        cache: "no-store",
        signal: AbortSignal.timeout(15_000),
      });
      if (response.status >= 500 && attempt < RETRY_DELAYS_MS.length) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS_MS[attempt]));
        continue;
      }
      const body = await response.json().catch(() => ({}));
      return { status: response.status, ok: response.ok, body: body };
    } catch {
      if (attempt < RETRY_DELAYS_MS.length) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS_MS[attempt]));
        continue;
      }
      return {
        status: 0,
        ok: false,
        body: {
          message: `Cannot reach the API at ${API_URL}. Is the backend running?`,
        },
      };
    }
  }
}

// GET a public { data, pagination } route. Errors are returned, not thrown,
// so a page can still render with a friendly message.
export async function apiGet<T>(path: string): Promise<ApiResult<T>> {
  const { status, ok, body } = await apiFetch(path);
  if (!ok) {
    return {
      ok: false,
      status: status,
      message: body.message ?? "Something went wrong.",
    };
  }
  return { ok: true, data: body.data, pagination: body.pagination };
}

// Like apiGet, for routes that send more next to "data"
// (the star summary of /api/reviews, the countries of /api/gallery)
export async function apiGetBody<B>(
  path: string,
): Promise<{ ok: true; body: B } | { ok: false; status: number; message: string }> {
  const { status, ok, body } = await apiFetch(path);
  if (!ok) {
    return { ok: false, status: status, message: body.message ?? "Something went wrong." };
  }
  return { ok: true, body: body as B };
}

// GET one catalogue item for a detail page. 404 -> the not-found page.
export async function apiGetItem<T>(path: string): Promise<T> {
  const result = await apiGet<T>(path);
  if (!result.ok) {
    if (result.status == 404 || result.status == 400) {
      notFound();
    }
    throw new Error(result.message);
  }
  return result.data;
}

// GET a customer route (/api/me/...). A 401 sends the user to the login page.
export async function apiGetMine<T>(path: string, returnTo: string): Promise<ApiResult<T>> {
  const result = await apiGet<T>(path);
  if (!result.ok && result.status == 401) {
    redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  }
  return result;
}

// Builds "?a=1&b=2" from page search params, keeping only the given keys
export function toQuery(
  searchParams: Record<string, string | string[] | undefined>,
  keys: string[],
  extra: Record<string, string> = {},
) {
  const query = new URLSearchParams(extra);
  for (const key of keys) {
    const value = searchParams[key];
    if (typeof value == "string" && value.trim() != "") {
      query.set(key, value.trim());
    }
  }
  const text = query.toString();
  return text ? `?${text}` : "";
}

// ── Saved copies of public data (home page bands, banners) ──
// The website keeps the last good answer for 5 minutes and refreshes it in
// the background, so visitors get the page at once even while the free
// database is waking up. A failed answer is never saved: the last good copy
// stays. No cookie is sent - only use these for data that is the same for
// every visitor (published items).
const PUBLIC_CACHE_SECONDS = 300;

const cachedPublicBody = unstable_cache(
  async (path: string) => {
    const response = await fetch(`${API_URL}${path}`, { signal: AbortSignal.timeout(15_000) });
    if (!response.ok) {
      throw new Error(`API ${response.status} for ${path}`); // not saved
    }
    return response.json();
  },
  ["public-api-v1"],
  { revalidate: PUBLIC_CACHE_SECONDS },
);

// Like apiGet, from the saved copy. Nothing saved yet and the API fails:
// falls back to apiGet (which tries again twice).
export async function apiGetPublic<T>(path: string): Promise<ApiResult<T>> {
  try {
    const body = await cachedPublicBody(path);
    return { ok: true, data: body.data, pagination: body.pagination };
  } catch {
    return apiGet<T>(path);
  }
}

// Like apiGetBody, from the saved copy
export async function apiGetBodyPublic<B>(
  path: string,
): Promise<{ ok: true; body: B } | { ok: false; status: number; message: string }> {
  try {
    return { ok: true, body: (await cachedPublicBody(path)) as B };
  } catch {
    return apiGetBody<B>(path);
  }
}
