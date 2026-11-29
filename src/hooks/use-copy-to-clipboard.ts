import { useCallback, useRef, useState } from "react";

const DEFAULT_RESET_MS = 2000;

export function useCopyToClipboard(resetMs = DEFAULT_RESET_MS) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearPendingReset = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const triggerRef = useCallback(
    (node: HTMLElement | null) => {
      if (!node) return;
      return () => {
        clearPendingReset();
      };
    },
    [clearPendingReset],
  );

  const copy = useCallback(
    (value: string) => {
      navigator.clipboard
        .writeText(value)
        .then(() => {
          setCopied(true);
          clearPendingReset();
          timeoutRef.current = setTimeout(() => {
            setCopied(false);
            timeoutRef.current = null;
          }, resetMs);
        })
        .catch(() => {});
    },
    [clearPendingReset, resetMs],
  );

  return { copied, copy, triggerRef };
}
