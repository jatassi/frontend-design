import { useSyncExternalStore } from "react";
import { colourReaches, configureStage, glassReaches, presetOf, themes, type EnvOverrides, type VariantId } from "../../kit";
import { screenIds } from "../screens/meta";
import { encodeHash, parseHash, type Place } from "./hash";
import { load, save } from "./storage";

export type PickerState = "open" | "collapsed" | "hidden";

export interface HarnessState extends Place {
  picker: PickerState;
  overrides: EnvOverrides;
}

const groundHex = { dark: "#0b0b0b", light: "#f0f0f0" } as const;
const pickers: readonly PickerState[] = ["open", "collapsed", "hidden"];

const defaults: HarnessState = {
  colour: "ground",
  glass: "floats",
  theme: "dark",
  screen: "home",
  picker: "open",
  overrides: {},
};

function fromStorage(raw: unknown, phone: boolean): HarnessState {
  const base = { ...defaults, picker: phone ? "collapsed" : "open" } satisfies HarnessState;
  if (typeof raw !== "object" || raw === null) return base;
  const r = raw as Record<string, unknown>;
  const pick = <T extends string>(list: readonly T[], v: unknown, d: T): T => ((list as readonly unknown[]).includes(v) ? (v as T) : d);
  return {
    ...base,
    colour: pick(colourReaches, r.colour, base.colour),
    glass: pick(glassReaches, r.glass, base.glass),
    theme: pick(themes, r.theme, base.theme),
    screen: pick(screenIds, r.screen, base.screen),
    picker: phone ? base.picker : pick(pickers, r.picker, base.picker) === "hidden" ? "open" : pick(pickers, r.picker, base.picker),
  };
}

let state: HarnessState = defaults;
const listeners = new Set<() => void>();

export const variantOf = (s: Place): VariantId | "custom" => presetOf(s.colour, s.glass)?.id ?? "custom";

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
  root.colour = s.colour;
  root.glass = s.glass;
  root.variant = variantOf(s);
  root.screen = s.screen;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", groundHex[s.theme]);
  configureStage({ colour: s.colour, glass: s.glass, theme: s.theme, overrides: s.overrides });
  writeHash(encodeHash(s));
  save({ colour: s.colour, glass: s.glass, theme: s.theme, screen: s.screen, picker: s.picker });
}

export const getHarness = (): HarnessState => state;

export function subscribeHarness(fn: () => void): () => void {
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
