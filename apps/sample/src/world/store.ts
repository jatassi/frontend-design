import { useRef, useSyncExternalStore } from "react";
import { getClock, storyTime, subscribeClock } from "../harness/clock";
import { keepUnchanged } from "./share";
import { seconds, type Action, type ActionInput, type Work, type World } from "./types";
import { worldAt } from "./world";

const tickMs = 250;

let actions: readonly Action[] = [];
let world: World = worldAt(0, actions);
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;
let releaseClock: (() => void) | null = null;

function recompute(): void {
  const t = storyTime();
  if (actions.some((a) => a.at > t)) actions = actions.filter((a) => a.at <= t);
  const next = keepUnchanged(world, worldAt(t, actions));
  if (next === world) return;
  world = next;
  for (const fn of listeners) fn();
}

function schedule(): void {
  const run = getClock().playing && listeners.size > 0;
  if (run && timer === null) timer = setInterval(recompute, tickMs);
  if (!run && timer !== null) {
    clearInterval(timer);
    timer = null;
  }
}

function onClock(): void {
  recompute();
  schedule();
}

function subscribeWorld(fn: () => void): () => void {
  listeners.add(fn);
  releaseClock ??= subscribeClock(onClock);
  onClock();
  return () => {
    listeners.delete(fn);
    schedule();
    if (listeners.size === 0 && releaseClock) {
      releaseClock();
      releaseClock = null;
    }
  };
}

export function readWorld(): World {
  recompute();
  return world;
}

export const getActions = (): readonly Action[] => actions;

export function dispatch(input: ActionInput): Action {
  const action: Action = { ...input, at: seconds(storyTime()) };
  actions = [...actions, action];
  recompute();
  return action;
}

const pickWorks = (w: World): readonly Work[] => w.works;

export const useWorks = (): readonly Work[] => useWorld(pickWorks);

export function useWorld<T>(selector: (w: World) => T): T {
  const memo = useRef<{ world: World; selector: (w: World) => T; value: T } | null>(null);
  const read = (): T => {
    const m = memo.current;
    if (m && m.world === world && m.selector === selector) return m.value;
    const fresh = selector(world);
    const value = m ? keepUnchanged(m.value, fresh) : fresh;
    memo.current = { world, selector, value };
    return value;
  };
  return useSyncExternalStore(subscribeWorld, read, read);
}
