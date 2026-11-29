import { useLayoutEffect, type RefObject } from "react";
import { stableKeys } from "./order";
import { ease, ms, reducedMotion, rippleDelay } from "./timing";

interface Seen {
  x: number;
  y: number;
  w: number;
  h: number;
  box: HTMLElement;
  el: HTMLElement;
  departed: boolean;
}

const seen = new Map<string, Seen>();
const moving = new WeakMap<HTMLElement, Animation>();

interface Point {
  x: number;
  y: number;
}

function originOf(box: HTMLElement): Point {
  const r = box.getBoundingClientRect();
  return { x: r.left - box.scrollLeft, y: r.top - box.scrollTop };
}

function translateOf(el: HTMLElement): Point {
  const t = getComputedStyle(el).translate;
  if (!t || t === "none") return { x: 0, y: 0 };
  const [x = "0", y = "0"] = t.split(" ");
  return { x: parseFloat(x) || 0, y: parseFloat(y) || 0 };
}

function items(box: HTMLElement): HTMLElement[] {
  return [...box.children].filter(
    (c): c is HTMLElement => c instanceof HTMLElement && c.dataset.flipKey !== undefined && c.dataset.flipGhost === undefined,
  );
}

function place(el: HTMLElement, origin: Point): { x: number; y: number; w: number; h: number } {
  const r = el.getBoundingClientRect();
  const t = translateOf(el);
  return { x: r.left - origin.x - t.x, y: r.top - origin.y - t.y, w: el.offsetWidth, h: el.offsetHeight };
}

function slide(el: HTMLElement, dx: number, dy: number, duration: number): void {
  moving.get(el)?.cancel();
  if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
  const a = el.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0px 0px" }], { duration, easing: ease });
  moving.set(el, a);
}

function arrive(el: HTMLElement, rank: number): void {
  moving.get(el)?.cancel();
  const reduce = reducedMotion();
  const a = el.animate(
    reduce ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: "0px 6px" }, { opacity: 1, translate: "0px 0px" }],
    { duration: reduce ? ms.label : ms.state, delay: reduce ? 0 : rippleDelay(rank), easing: ease, fill: "backwards" },
  );
  moving.set(el, a);
}

function copyCanvases(from: HTMLElement, to: HTMLElement): void {
  const sources = from.querySelectorAll("canvas");
  const copies = to.querySelectorAll("canvas");
  sources.forEach((src, i) => {
    const copy = copies[i];
    if (!copy || src.width === 0 || src.height === 0) return;
    copy.width = src.width;
    copy.height = src.height;
    copy.getContext("2d")?.drawImage(src, 0, 0);
  });
}

function leave(box: HTMLElement, el: HTMLElement, at: Seen): void {
  const ghost = el.cloneNode(true) as HTMLElement;
  copyCanvases(el, ghost);
  ghost.dataset.flipGhost = "";
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  Object.assign(ghost.style, {
    position: "absolute",
    top: "0px",
    left: "0px",
    width: `${at.w}px`,
    height: `${at.h}px`,
    margin: "0px",
    pointerEvents: "none",
    translate: "none",
  });
  box.append(ghost);
  const here = ghost.getBoundingClientRect();
  const o = originOf(box);
  ghost.style.translate = `${o.x + at.x - here.left}px ${o.y + at.y - here.top}px`;
  ghost
    .animate([{ opacity: 1 }, { opacity: 0 }], { duration: reducedMotion() ? ms.label : 150, easing: "ease", fill: "forwards" })
    .finished.then(
      () => ghost.remove(),
      () => ghost.remove(),
    );
}

export function useFlipList(ref: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    let order: string[] = [];
    let held = new Map<string, HTMLElement>();

    const record = (): void => {
      const o = originOf(box);
      order = [];
      held = new Map();
      for (const el of items(box)) {
        const key = el.dataset.flipKey ?? "";
        seen.set(key, { ...place(el, o), box, el, departed: false });
        order.push(key);
        held.set(key, el);
      }
    };

    const flip = (): void => {
      const now = items(box);
      const keys = now.map((el) => el.dataset.flipKey ?? "");
      const present = new Set(keys);
      const gone = [...held].filter(([k]) => !present.has(k));
      if (gone.length === 0 && keys.length === order.length && keys.every((k, i) => k === order[i] && held.get(k) === now[i])) return;
      for (const [k] of gone) {
        const s = seen.get(k);
        if (s && s.box === box) s.departed = true;
      }

      const o = originOf(box);
      const stable = stableKeys(order, keys);
      const reduce = reducedMotion();
      let arrivals = 0;
      const plan: (() => void)[] = [];
      for (const el of now) {
        const key = el.dataset.flipKey ?? "";
        const before = seen.get(key);
        const visual = translateOf(el);
        const to = place(el, o);
        if (before && before.box === box && before.el === el) {
          const dx = before.x + visual.x - to.x;
          const dy = before.y + visual.y - to.y;
          if (!reduce) plan.push(() => slide(el, dx, dy, stable.has(key) ? ms.state : ms.big));
        } else if (before && before.box !== box && (before.departed || !before.el.isConnected) && before.box.isConnected) {
          const from = originOf(before.box);
          const dx = from.x + before.x - (o.x + to.x);
          const dy = from.y + before.y - (o.y + to.y);
          plan.push(() => (reduce ? arrive(el, 0) : slide(el, dx, dy, ms.big)));
        } else {
          const rank = arrivals++;
          plan.push(() => arrive(el, rank));
        }
        seen.set(key, { ...to, box, el, departed: false });
      }
      for (const run of plan) run();

      const leaving = gone;
      order = keys;
      held = new Map(now.map((el, i) => [keys[i] ?? "", el]));
      queueMicrotask(() => {
        for (const [k, el] of leaving) {
          const s = seen.get(k);
          if (!s || s.box !== box || !s.departed) continue;
          seen.delete(k);
          if (box.isConnected) leave(box, el, s);
        }
      });
    };

    record();
    const mo = new MutationObserver(flip);
    mo.observe(box, { childList: true });
    const ro = new ResizeObserver(record);
    ro.observe(box);
    return () => {
      mo.disconnect();
      ro.disconnect();
    };
  }, [ref]);
}
