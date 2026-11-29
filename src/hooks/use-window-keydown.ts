import { useCallback, useRef } from "react";

/**
 * Attaches a window `keydown` listener for the lifetime of the mounted host
 * element via a React 19 ref cleanup callback (no `useEffect`).
 */
export function useWindowKeydown(handler: (event: KeyboardEvent) => void) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  return useCallback((node: HTMLElement | null) => {
    if (!node) return;
    const listener = (event: KeyboardEvent) => handlerRef.current(event);
    window.addEventListener("keydown", listener);
    return () => {
      window.removeEventListener("keydown", listener);
    };
  }, []);
}
