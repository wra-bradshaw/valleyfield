import { useCallback, useRef, useState } from "react";
import { TURNSTILE_SCRIPT_SELECTOR } from "@/lib/turnstile-config";

interface TurnstileRenderOptions {
  sitekey: string;
  theme?: "light" | "dark" | "auto";
  appearance?: "always" | "execute" | "interaction-only";
}

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: TurnstileRenderOptions,
  ) => string | undefined;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

interface UseTurnstileOptions {
  siteKey: string;
  theme?: "light" | "dark" | "auto";
  appearance?: "always" | "execute" | "interaction-only";
}

export function useTurnstile({
  siteKey,
  theme = "light",
  appearance = "interaction-only",
}: UseTurnstileOptions) {
  const widgetIdRef = useRef<string | undefined>(undefined);
  const [loadFailed, setLoadFailed] = useState(false);

  const containerRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node || !siteKey) return;

      let disposed = false;

      const mountWidget = () => {
        if (disposed || !window.turnstile?.render) return;
        setLoadFailed(false);
        widgetIdRef.current = window.turnstile.render(node, {
          sitekey: siteKey,
          theme,
          appearance,
        });
      };

      const handleLoadError = () => {
        if (!disposed) {
          setLoadFailed(true);
        }
      };

      let scriptEl: HTMLScriptElement | null = null;
      if (window.turnstile?.render) {
        mountWidget();
      } else {
        scriptEl = document.querySelector<HTMLScriptElement>(
          TURNSTILE_SCRIPT_SELECTOR,
        );
        if (scriptEl) {
          scriptEl.addEventListener("load", mountWidget, { once: true });
          scriptEl.addEventListener("error", handleLoadError, { once: true });
        } else {
          setLoadFailed(true);
        }
      }

      return () => {
        disposed = true;
        scriptEl?.removeEventListener("load", mountWidget);
        scriptEl?.removeEventListener("error", handleLoadError);
        if (widgetIdRef.current !== undefined) {
          window.turnstile?.remove(widgetIdRef.current);
          widgetIdRef.current = undefined;
        }
      };
    },
    [siteKey, theme, appearance],
  );

  const reset = useCallback(() => {
    window.turnstile?.reset(widgetIdRef.current);
  }, []);

  return { containerRef, reset, loadFailed };
}
