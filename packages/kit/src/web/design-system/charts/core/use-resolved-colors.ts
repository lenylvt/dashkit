import { useSyncExternalStore } from "react";

const SERVER_COLOR = "#000000";
const cache = new Map<string, string[]>();

function subscribeToTheme(onChange: () => void) {
  // The theme flips through the root's class (and a density or brand change through its style).
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "style"],
  });
  return () => observer.disconnect();
}

function toHex(channel: number | undefined): string {
  return (channel ?? 0).toString(16).padStart(2, "0");
}

/** Any CSS colour (a token, `color-mix`, OKLCH) as #rrggbb, read from what the browser paints. */
function resolveColor(color: string, canvas: CanvasRenderingContext2D | null): string {
  const probe = document.createElement("span");
  probe.style.color = color;
  document.body.append(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  if (!canvas) {
    return SERVER_COLOR;
  }
  canvas.clearRect(0, 0, 1, 1);
  canvas.fillStyle = computed;
  canvas.fillRect(0, 0, 1, 1);
  const [r, g, b] = canvas.getImageData(0, 0, 1, 1).data;
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Design-system colours for code that cannot read CSS, such as a WebGL shader: each colour is resolved to
 * hex in the current theme, and again when the theme changes.
 */
export function useResolvedColors(colors: readonly string[]): readonly string[] {
  const key = colors.join("|");
  const snapshot = () => {
    const cacheKey = `${document.documentElement.className}|${document.documentElement.getAttribute("style") ?? ""}|${key}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      return cached;
    }
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    const resolved = colors.map((color) => resolveColor(color, context));
    cache.set(cacheKey, resolved);
    return resolved;
  };
  const serverSnapshot = () => colors.map(() => SERVER_COLOR);
  return useSyncExternalStore(subscribeToTheme, snapshot, serverSnapshot);
}
