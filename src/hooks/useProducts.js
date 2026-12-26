import { useCallback, useEffect, useRef, useState } from "react";
import api from "../lib/axios";

const CHANGE_KEY = "portfolio:products-changed";

// Notify other tabs only after the server has accepted the change.
export function notifyProductsChanged() {
  try {
    localStorage.setItem(CHANGE_KEY, String(Date.now()));
  } catch {
    // Storage may be disabled. Returning to the tab also refreshes it.
  }
}

export function useProducts({ admin = false, onError } = {}) {
  const [products, setProducts] = useState(admin ? null : []);
  const pending = useRef(null);

  const cancelLoad = useCallback(() => {
    pending.current?.abort();
    pending.current = null;
  }, []);

  const reload = useCallback(() => {
    cancelLoad();
    const controller = new AbortController();
    pending.current = controller;
    // Bypass the dashboard cache and any old 60s browser cache entries.
    return api
      .get(admin ? "/products" : "/products/public", {
        adapter: "fetch",
        fetchOptions: { cache: "no-store" },
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (!Array.isArray(data.data)) throw new Error("Invalid product list");
        if (!controller.signal.aborted) setProducts(data.data);
      })
      .catch((error) => {
        // Keep the last confirmed list during a transient network failure.
        if (!controller.signal.aborted) onError?.(error);
      });
  }, [admin, cancelLoad, onError]);

  useEffect(() => {
    const changed = (event) => {
      if (event.key === CHANGE_KEY) reload();
    };
    const restored = (event) => {
      if (event.persisted) reload();
    };
    reload();
    window.addEventListener("storage", changed);
    window.addEventListener("focus", reload);
    window.addEventListener("pageshow", restored);
    return () => {
      cancelLoad();
      window.removeEventListener("storage", changed);
      window.removeEventListener("focus", reload);
      window.removeEventListener("pageshow", restored);
    };
  }, [cancelLoad, reload]);

  return { products, setProducts, reload, cancelLoad };
}
