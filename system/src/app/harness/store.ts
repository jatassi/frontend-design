import { useSyncExternalStore } from "react";
import { configureStage, frosts, posterStatuses, themes, tints, type EnvOverrides, type Frost, type PosterStatus, type Tint } from "../../kit";
import { screenIds } from "../screens/meta";
import { encodeHash, parseHash, type Place } from "./hash";
import { load, save } from "./storage";

type PickerState = "open" | "collapsed" | "hidden";

export interface Dials {
  tint: Tint;
  frost: Frost;
  poster: PosterStatus;
}

export interface HarnessState extends Place, Dials {
  picker: PickerState;
  overrides: EnvOverrides;
}

const pickers: readonly PickerState[] = ["open", "collapsed", "hidden"];

const defaults: HarnessState = {
  theme: "dark",
  screen: "home",
  tint: "faint",
  frost: "clear",
  poster: "line",
  picker: "open",
  overrides: {},
};

function fromStorage(raw: unknown, phone: boolean): HarnessState {
  const base = { ...defaults, picker: phone ? "collapsed" : "open" } satisfies HarnessState;
  if (typeof raw !== "object" || raw === null) return base;
  const r = raw as Record<string, unknown>;
  const pick = <T extends string>(list: readonly T[], v: unknown, d: T): T => ((list as readonly unknown[]).includes(v) ? (v as T) : d);
  const picker = pick(pickers, r.picker, base.picker);
  return {
    ...base,
    theme: pick(themes, r.theme, base.theme),
    screen: pick(screenIds, r.screen, base.screen),
    tint: pick(tints, r.tint, base.tint),
    frost: pick(frosts, r.frost, base.frost),
    poster: pick(posterStatuses, r.poster, base.poster),
    picker: phone ? base.picker : picker === "hidden" ? "open" : picker,
  };
}

let state: HarnessState = defaults;
const listeners = new Set<() => void>();

function writeHash(hash: string): void {
  if (location.hash === `#${hash}`) return;
  try {
    history.replaceState(null, "", `#${hash}`);
  } catch {
    location.hash = hash;
  }
}

function apply(s: HarnessState): void {
  const root = document.documentElement.dataset;
  root.theme = s.theme;
  root.tint = s.tint;
  root.frost = s.frost;
  root.screen = s.screen;
  root.picker = s.picker;
  configureStage({ theme: s.theme, overrides: s.overrides });
  writeHash(encodeHash(s));
  save({ theme: s.theme, screen: s.screen, tint: s.tint, frost: s.frost, poster: s.poster, picker: s.picker });
}

export const getHarness = (): HarnessState => state;

function subscribeHarness(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setHarness(patch: Partial<HarnessState>): void {
  state = { ...state, ...patch, overrides: patch.overrides ? { ...state.overrides, ...patch.overrides } : state.overrides };
  apply(state);
  for (const fn of listeners) fn();
}

export function startHarness(phone: boolean): void {
  const stored = fromStorage(load(), phone);
  state = { ...stored, ...parseHash(location.hash, stored) };
  apply(state);
  window.addEventListener("hashchange", () => setHarness(parseHash(location.hash, state)));
}

export function useHarness(): HarnessState {
  return useSyncExternalStore(subscribeHarness, getHarness, getHarness);
}

export const hrefFor = (patch: Partial<Place>): string => `#${encodeHash({ ...state, ...patch })}`;
