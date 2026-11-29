import { describe, expect, it } from "vitest";
import { glassReaches, themes } from "../../variant";
import { resolveMaterial } from "../materials";
import type { Env, SurfaceRole } from "../model";
import { opticsFor } from "./optics";

const roles: readonly SurfaceRole[] = [
  "topbar", "sidebar", "panel", "tray", "card", "capsule", "float", "tooltip",
  "dialog", "toast", "sheet", "m-topbar", "m-tabbar", "art", "scrim",
];

describe("opticsFor", () => {
  const cases = glassReaches.flatMap((glass) =>
    themes.flatMap((theme) =>
      (["desktop", "phone"] as const).flatMap((device) =>
        roles.map((role) => {
          const env: Env = { mode: "gl", engine: "webkit", device, reduceMotion: false, reduceTransparency: false };
          return { glass, theme, device, role, material: resolveMaterial({ role, motion: "static" }, glass, env) };
        }),
      ),
    ),
  );

  it("gives optics to every surface the stage draws as glass", () => {
    const missing = cases.filter((c) => c.material === "canvas" && c.role !== "art" && c.role !== "scrim" && !opticsFor(c.role, c.glass, c.theme));
    expect(missing).toEqual([]);
  });
});
