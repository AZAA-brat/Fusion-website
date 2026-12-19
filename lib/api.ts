import { clearToken, getToken } from "./token";

// body: the parsed 400 body, for showing a field's messages next to that field.
export type ApiError = { status: number; message: string; body?: unknown };

// DRF error bodies: {"detail": "..."} or {"field": ["msg", ...], "non_field_errors": [...]}.
export function errorMessage(body: unknown, fallback: string): string {
  if (!body || typeof body !== "object") return fallback;
  const lines = Object.entries(body).map(([field, value]) => {
    const text = Array.isArray(value) ? value.join(" ") : String(value);
    return field === "detail" || field === "non_field_errors" ? text : `${field}: ${text}`;
  });
  return lines.join("\n") || fallback;
}

// auth: false for register and login: a stale token makes those public endpoints answer 401.
export async function api<T = unknown>(path: string, { auth = true, ...init }: RequestInit & { auth?: boolean } = {}): Promise<T> {
  const base = process.env.NEXT_PUBLIC_API_URL;
  if (!base) throw { status: 0, message: "NEXT_PUBLIC_API_URL is not set" } satisfies ApiError;

  const headers = new Headers(init.headers);
  if (init.body) headers.set("Content-Type", "application/json");
  const token = auth && getToken();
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
  if (!res.ok) throw { status: res.status, message: errorMessage(body, res.statusText || "Request failed"), body } satisfies ApiError;
  return body as T;
}
