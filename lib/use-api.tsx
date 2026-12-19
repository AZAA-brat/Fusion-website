"use client";

import { useEffect, useState } from "react";
import { api, type ApiError } from "./api";

// GET on every mount (no-store), so numbers are fresh each time a page opens.
// Loading/error are derived from which request finished last, not set inside the effect.
export function useApi<T>(path: string) {
  const [attempt, setAttempt] = useState(0);
  const key = `${path}#${attempt}`;
  const [res, setRes] = useState<{ key: string; data?: T; error?: string }>({ key: "" });
  useEffect(() => {
    let live = true;
    api<T>(path, { cache: "no-store" }).then(
      (data) => live && setRes({ key, data }),
      (e: ApiError) => live && setRes({ key, error: e.status === 0 ? `${e.message} Try again.` : e.message }),
    );
    return () => {
      live = false;
    };
  }, [path, key]);
  const loading = res.key !== key;
  return { data: res.data, error: loading ? "" : res.error, loading, retry: () => setAttempt((n) => n + 1) };
}

// Loading line (the free server can take a minute to wake) or the error with a Retry button.
export function ApiStatus({ loading, error, retry }: { loading: boolean; error?: string; retry: () => void }) {
  if (error)
    return (
      <div role="alert" className="space-y-2 text-sm text-danger">
        <p className="whitespace-pre-line">{error}</p>
        <button className="rounded-lg border border-line px-3 py-1.5 text-sm hover:bg-background" onClick={retry}>
          Retry
        </button>
      </div>
    );
  return loading ? <p className="text-sm text-muted">Loading… The server may take up to a minute to wake up.</p> : null;
}
