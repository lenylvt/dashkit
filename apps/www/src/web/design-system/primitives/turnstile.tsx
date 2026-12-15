import { useEffect, useEffectEvent, useRef } from "react";

import { cn } from "../foundations/cn";
import { useTheme } from "../foundations/theme";

type TurnstileWidget = {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      action?: string;
      theme: "light" | "dark";
      size: "flexible";
      appearance: "always" | "interaction-only";
      callback(token: string): void;
      "expired-callback"(): void;
      "error-callback"(): void;
    },
  ): string;
  remove(widgetId: string): void;
};

declare global {
  interface Window {
    turnstile?: TurnstileWidget;
  }
}

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<TurnstileWidget> | undefined;

/** Loads Cloudflare's script once for the whole app. */
function loadTurnstile() {
  loading ??= new Promise<TurnstileWidget>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.addEventListener("load", () => {
      if (window.turnstile === undefined) {
        reject(new Error("Turnstile loaded without its API"));
      } else {
        resolve(window.turnstile);
      }
    });
    script.addEventListener("error", () => {
      loading = undefined;
      reject(new Error("Turnstile could not load"));
    });
    document.head.append(script);
  });
  return loading;
}

type TurnstileProps = {
  /** The public site key (GET /api/turnstile gives it). */
  siteKey: string;
  /** Names the form in Turnstile's analytics, such as "sign-in". */
  action?: string;
  /**
   * `interaction-only` (default) shows nothing unless Cloudflare needs the person to click;
   * `always` keeps the check in view.
   */
  appearance?: "always" | "interaction-only";
  /** The proof to send with the form (header `cf-turnstile-response`); undefined once it expires. */
  onToken: (token: string | undefined) => void;
  className?: string;
};

/**
 * Cloudflare Turnstile: proves a person is behind a form without a puzzle. Most people never see
 * it; the server checks the token with requireTurnstile. Follows the app's light or dark theme.
 */
export function Turnstile({
  siteKey,
  action,
  appearance = "interaction-only",
  onToken,
  className,
}: TurnstileProps) {
  const container = useRef<HTMLDivElement>(null);
  const theme = useTheme();
  // The latest onToken without re-rendering the widget when the parent passes a new function.
  const handleToken = useEffectEvent((token: string | undefined) => onToken(token));

  useEffect(() => {
    let widgetId: string | undefined;
    let isCancelled = false;
    void loadTurnstile().then((turnstile) => {
      if (isCancelled || container.current === null) {
        return;
      }
      widgetId = turnstile.render(container.current, {
        sitekey: siteKey,
        action,
        theme,
        size: "flexible",
        appearance,
        callback: (token) => handleToken(token),
        "expired-callback": () => handleToken(undefined),
        "error-callback": () => handleToken(undefined),
      });
    });
    return () => {
      isCancelled = true;
      if (widgetId !== undefined) {
        window.turnstile?.remove(widgetId);
      }
    };
  }, [siteKey, action, appearance, theme]);

  return <div ref={container} className={cn("w-full", className)} />;
}
