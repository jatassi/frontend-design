import { getEnv } from "../stage/env";

export const ease = "cubic-bezier(.23, 1, .32, 1)";

export const ms = {
  out: 110,
  label: 160,
  state: 220,
  big: 350,
  stagger: 30,
} as const;

export const reducedMotion = (): boolean => getEnv().reduceMotion;

const ripple = [0, 30, 55, 75, 90, 100] as const;

export function rippleDelay(index: number): number {
  return ripple[Math.min(index, ripple.length - 1)] ?? 0;
}

export function settleIn(el: Element, delay = 0): Animation {
  const reduce = reducedMotion();
  return el.animate(
    reduce ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, filter: "blur(2px)" }, { opacity: 1, filter: "blur(0px)" }],
    { duration: reduce ? ms.label : ms.state, delay, easing: "ease", fill: "backwards" },
  );
}
