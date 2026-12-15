import { useEffect, useState } from "react";

/**
 * The size of an element, kept current with a ResizeObserver. Put the ref on a wrapper inside the
 * element you animate, never on the animated element itself, or the measure follows the animation.
 * offsetSize reads layout size, which ignores transforms such as an opening scale.
 */
export function useMeasure<T extends HTMLElement>({ offsetSize = false } = {}) {
  const [node, setNode] = useState<T | null>(null);
  const [bounds, setBounds] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!node) {
      return;
    }
    const update = () => {
      if (offsetSize) {
        setBounds({ width: node.offsetWidth, height: node.offsetHeight });
        return;
      }
      const { width, height } = node.getBoundingClientRect();
      setBounds({ width, height });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, offsetSize]);

  return [setNode, bounds] as const;
}
