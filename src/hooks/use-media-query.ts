import * as React from "react";

/**
 * Subscribes to a CSS media query without an effect. The server snapshot is
 * `false` so mobile-first markup renders first and desktop resolves on
 * hydration (overlay content only mounts after hydration, so nothing flashes).
 */
export function useMediaQuery(query: string) {
  const subscribe = React.useCallback(
    (onStoreChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onStoreChange);
      return () => mql.removeEventListener("change", onStoreChange);
    },
    [query],
  );

  const getSnapshot = React.useCallback(
    () => window.matchMedia(query).matches,
    [query],
  );

  return React.useSyncExternalStore(subscribe, getSnapshot, () => false);
}
