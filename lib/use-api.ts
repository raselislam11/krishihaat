"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "./api-client";

// protected GET API কল করার ছোট hook: loading, error ও reload handles
export function useApiData<T>(path: string | null) {
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = path ? `${path}|${reloadKey}` : "";
  const [state, setState] = useState<{
    key: string;
    data?: T;
    error?: string;
  } | null>(null);

  useEffect(() => {
    if (!path || !requestKey) return;
    let cancelled = false;

    apiFetch<T>(path)
      .then((data) => {
        if (!cancelled) setState({ key: requestKey, data });
      })
      .catch((err) => {
        if (!cancelled) {
          setState({
            key: requestKey,
            error: err instanceof Error ? err.message : "Something went wrong",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [path, requestKey]);

  const active = state?.key === requestKey;

  return {
    data: active ? state?.data ?? null : null,
    loading: Boolean(path) && !active,
    error: active ? state?.error ?? "" : "",
    reload: () => setReloadKey((key) => key + 1),
  };
}
