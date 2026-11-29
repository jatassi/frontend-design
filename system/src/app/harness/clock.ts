import { useEffect, useState, useSyncExternalStore } from "react";

export type Speed = 1 | 4;

export interface Clock {
  playing: boolean;
  speed: Speed;
  at: number;
  since: number;
}

let clock: Clock = { playing: true, speed: 1, at: 0, since: performance.now() };
const listeners = new Set<() => void>();

function commit(next: Clock): void {
  clock = next;
  for (const fn of listeners) fn();
}

export const getClock = (): Clock => clock;

export function subscribeClock(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function storyTime(c: Clock = clock, now = performance.now()): number {
  return c.playing ? c.at + ((now - c.since) / 1000) * c.speed : c.at;
}

export function play(): void {
  if (!clock.playing) commit({ ...clock, playing: true, since: performance.now() });
}

export function pause(): void {
  if (clock.playing) commit({ ...clock, playing: false, at: storyTime() });
}

export const toggle = (): void => (clock.playing ? pause() : play());

export function seek(t: number): void {
  commit({ ...clock, playing: false, at: Math.max(0, t) });
}

export function replay(): void {
  commit({ ...clock, playing: true, at: 0, since: performance.now() });
}

export function setSpeed(speed: Speed): void {
  const now = performance.now();
  commit({ ...clock, speed, at: storyTime(clock, now), since: now });
}

export function useClock(): Clock {
  return useSyncExternalStore(subscribeClock, getClock, getClock);
}

export function useStoryTime(hz = 10): number {
  const c = useClock();
  const [now, setNow] = useState(() => performance.now());
  useEffect(() => {
    if (!c.playing) return;
    const id = window.setInterval(() => setNow(performance.now()), 1000 / hz);
    return () => window.clearInterval(id);
  }, [c, hz]);
  return storyTime(c, Math.max(now, c.since));
}
