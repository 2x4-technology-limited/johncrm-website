import { useEffect, useLayoutEffect, useRef } from "react";
import "./rolling-price.css";

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

// All supported prices use either whole units or two decimal places.
// Align digits around the decimal separator when one price has no fraction.
function fractionLength(text: string) {
  return text.match(/[.,٫](\p{Nd}{1,2})[^\p{Nd}]*$/u)?.[1].length ?? 0;
}

/** The formatted price is always current. Only the decorative layer rolls. */
export function RollingPrice({ value, amount }: { value: string; amount: number }) {
  const previous = useRef({ value, amount });
  const reels = useRef<HTMLSpanElement>(null);
  useBeforePaint(() => {
    const old = previous.current;
    previous.current = { value, amount };
    const layer = reels.current;
    if (!layer || old.value === value || old.amount === amount ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Match the units from the right, independent of symbols and grouping marks.
    const digits = (old.value.match(/\p{Nd}/gu) ?? []).reverse();
    const offset = fractionLength(old.value) - fractionLength(value);
    let place = 0;
    const slots = Array.from(value).reverse().map(char => {
      const slot = document.createElement("span");
      slot.dataset.to = char;
      if (/\p{Nd}/u.test(char)) {
        const before = digits[place + offset] ?? "";
        if (before !== char) {
          slot.dataset.from = before;
          slot.style.animationDelay = Math.min(place * 18, 90) + "ms";
        }
        place++;
      }
      return slot;
    });
    layer.dataset.direction = amount > old.amount ? "up" : "down";
    layer.replaceChildren(...slots.reverse());
    const clear = () => layer.replaceChildren();
    const timeout = window.setTimeout(clear, 400);
    return () => { window.clearTimeout(timeout); clear(); };
  }, [value, amount]);

  return <span className="rolling-price"><span>{value}</span><span aria-hidden="true" ref={reels} /></span>;
}
