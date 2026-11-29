import { useCallback, useRef } from "react";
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

  const containerRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node || !siteKey) return;

      let disposed = false;

      const mountWidget = () => {
        if (disposed || !window.turnstile?.render) return;
        widgetIdRef.current = window.turnstile.render(node, {
          sitekey: siteKey,
          theme,
          appearance,
        });
      };

      let scriptEl: HTMLScriptElement | null = null;
      if (window.turnstile?.render) {
        mountWidget();
      } else {
        scriptEl = document.querySelector<HTMLScriptElement>(
          TURNSTILE_SCRIPT_SELECTOR,
        );
        scriptEl?.addEventListener("load", mountWidget, { once: true });
      }

      return () => {
        disposed = true;
        scriptEl?.removeEventListener("load", mountWidget);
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

  return { containerRef, reset };
}
