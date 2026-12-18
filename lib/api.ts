import { clearToken, getToken } from "./token";

export type ApiError = { status: number; message: string };

// DRF error bodies: {"detail": "..."} or {"field": ["msg", ...], "non_field_errors": [...]}.
export function errorMessage(body: unknown, fallback: string): string {
  if (!body || typeof body !== "object") return fallback;
  const lines = Object.entries(body).map(([field, value]) => {
    const text = Array.isArray(value) ? value.join(" ") : String(value);
    return field === "detail" || field === "non_field_errors" ? text : `${field}: ${text}`;
  });
  return lines.join("\n") || fallback;
}

export async function api<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const base = process.env.NEXT_PUBLIC_API_URL;
  if (!base) throw { status: 0, message: "NEXT_PUBLIC_API_URL is not set" } satisfies ApiError;

  const headers = new Headers(init.headers);
  if (init.body) headers.set("Content-Type", "application/json");
  const token = getToken();
  if (token) headers.set("Authorization", `Token ${token}`);

  let res: Response;
  try {
    res = await fetch(base.replace(/\/$/, "") + path, { ...init, headers });
  } catch {
    throw { status: 0, message: "Can't reach the server. Check your connection." } satisfies ApiError;
  }

  const text = await res.text();
  let body: unknown; // non-JSON (e.g. HTML error page) stays undefined
  try {
    body = text ? JSON.parse(text) : undefined;
  } catch {}

  if (res.status === 401) {
    clearToken();
    // Not a component, so no router; a full reload also drops any in-memory user state.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login");
  }
  if (!res.ok) throw { status: res.status, message: errorMessage(body, res.statusText || "Request failed") } satisfies ApiError;
  return body as T;
}
