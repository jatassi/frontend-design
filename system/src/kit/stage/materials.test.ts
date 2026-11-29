import { describe, expect, it } from "vitest";
import { glassReaches, type GlassReach } from "../variant";
import { resolveMaterial } from "./materials";
import type { Env, Material, SurfaceRole, SurfaceSpec } from "./model";

const gl: Env = { mode: "gl", engine: "blink", device: "desktop", reduceMotion: false, reduceTransparency: false };
const env = (over: Partial<Env> = {}): Env => ({ ...gl, ...over });

const roles: readonly SurfaceRole[] = [
  "topbar", "sidebar", "panel", "tray", "card", "capsule", "float", "tooltip",
  "dialog", "toast", "sheet", "m-topbar", "m-tabbar", "art", "scrim",
];

type Case = [string, SurfaceSpec, GlassReach, Partial<Env>, Material];

const cases: Case[] = [
  ["Room keeps the panel solid", { role: "panel" }, "floats", {}, "solid"],
  ["Window makes the panel canvas glass", { role: "panel" }, "chrome", {}, "canvas"],
  ["Liquid makes the panel canvas glass", { role: "panel" }, "all", {}, "canvas"],
  ["Liquid dissolves the panel on a stage page", { role: "panel", stage: true }, "all", {}, "none"],
  ["Window keeps the panel on a stage page", { role: "panel", stage: true }, "chrome", {}, "canvas"],
  ["a scrolling panel is never canvas", { role: "panel", motion: "scrolls" }, "chrome", {}, "frost"],
  ["the CSS stage turns canvas into frost", { role: "panel" }, "chrome", { mode: "css" }, "frost"],
  ["a lost context turns canvas into frost", { role: "sidebar" }, "all", { mode: "lost" }, "frost"],
  ["Room and Window leave the sidebar on the ground", { role: "sidebar" }, "chrome", {}, "none"],
  ["Liquid makes the sidebar a glass slab", { role: "sidebar" }, "all", {}, "canvas"],
  ["the top bar is always on the ground", { role: "topbar" }, "all", {}, "none"],
  ["Room capsules are plain", { role: "capsule" }, "floats", {}, "solid"],
  ["Window desktop capsules are plain", { role: "capsule" }, "chrome", {}, "solid"],
  ["Window phone capsules are lensed glass", { role: "capsule" }, "chrome", { device: "phone" }, "frost-lens"],
  ["Liquid desktop capsules are canvas glass", { role: "capsule" }, "all", {}, "canvas"],
  ["Liquid phone capsules are lensed glass", { role: "capsule" }, "all", { device: "phone" }, "frost-lens"],
  ["lens falls back to frost off Blink", { role: "capsule" }, "all", { device: "phone", engine: "webkit" }, "frost"],
  ["Room floats are frost", { role: "float" }, "floats", {}, "frost"],
  ["Window floats are lensed", { role: "float" }, "chrome", {}, "frost-lens"],
  ["Gecko floats are frost", { role: "float" }, "chrome", { engine: "gecko" }, "frost"],
  ["Room dialogs are solid", { role: "dialog" }, "floats", {}, "solid"],
  ["Window dialogs are frost", { role: "dialog" }, "chrome", {}, "frost"],
  ["Liquid trays are frost", { role: "tray" }, "all", {}, "frost"],
  ["Window trays are solid", { role: "tray" }, "chrome", {}, "solid"],
  ["tooltips are always solid", { role: "tooltip" }, "all", {}, "solid"],
  ["phone bars are frost", { role: "m-tabbar" }, "floats", {}, "frost"],
  ["art planes are drawn by the stage", { role: "art" }, "chrome", {}, "canvas"],
  ["art planes vanish on the CSS stage", { role: "art" }, "chrome", { mode: "css" }, "none"],
  ["reduced transparency makes glass solid", { role: "float" }, "all", { reduceTransparency: true }, "solid"],
  ["reduced transparency keeps the ground bare", { role: "topbar" }, "all", { reduceTransparency: true }, "none"],
  ["reduced transparency drops scrims", { role: "scrim" }, "all", { reduceTransparency: true }, "none"],
];

describe("resolveMaterial", () => {
  it.each(cases)("%s", (_name, spec, glass, over, expected) => {
    expect(resolveMaterial(spec, glass, env(over))).toBe(expected);
  });

  const envs: Env[] = [];
  for (const mode of ["gl", "css", "lost"] as const)
    for (const engine of ["blink", "webkit", "gecko"] as const)
      for (const device of ["desktop", "phone"] as const)
        for (const reduceTransparency of [false, true])
          envs.push({ mode, engine, device, reduceMotion: false, reduceTransparency });

  const all = envs.flatMap((e) =>
    glassReaches.flatMap((glass) =>
      roles.flatMap((role) =>
        (["static", "scrolls"] as const).map((motion) => ({ e, glass, spec: { role, motion }, m: resolveMaterial({ role, motion }, glass, e) })),
      ),
    ),
  );

  it("never asks for canvas without a GL stage", () => {
    expect(all.filter(({ e, m }) => e.mode !== "gl" && m === "canvas")).toEqual([]);
  });

  it("never lenses off Blink", () => {
    expect(all.filter(({ e, m }) => e.engine !== "blink" && m === "frost-lens")).toEqual([]);
  });

  it("never puts canvas glass on a scrolling surface", () => {
    expect(all.filter(({ spec, m }) => spec.motion === "scrolls" && spec.role !== "art" && spec.role !== "scrim" && m === "canvas")).toEqual([]);
  });

  it("is opaque or bare under reduced transparency", () => {
    expect(all.filter(({ e, m }) => e.reduceTransparency && m !== "solid" && m !== "none")).toEqual([]);
  });
});
