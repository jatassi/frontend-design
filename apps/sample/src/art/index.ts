import { artworkId, registerArtwork, type ArtRecipe, type ArtworkId, type Oklch } from "@jatassi/kit";

export interface ArtEntry {
  id: ArtworkId;
  title: string;
  year: number;
  recipe: ArtRecipe;
}

const c = (l: number, chroma: number, h: number): Oklch => ({ l, c: chroma, h });

type Def = Omit<ArtRecipe, "title" | "type"> & { type: Omit<ArtRecipe["type"], "credit"> & { credit?: boolean } };

function entry(title: string, year: number, def: Def): ArtEntry {
  const { credit, ...type } = def.type;
  return {
    id: artworkId(title.toLowerCase().replace(/[^a-z0-9]+/g, "-")),
    title,
    year,
    recipe: { ...def, title, type: credit ? { ...type, credit: String(year) } : type },
  };
}

export const artEntries: readonly ArtEntry[] = [
  entry("Low Tide Country", 2023, {
    seed: 11,
    layers: [
      { kind: "sky", stops: [[0, c(0.3, 0.035, 150)], [0.34, c(0.5, 0.06, 128)], [0.55, c(0.78, 0.09, 102)], [0.6, c(0.86, 0.075, 96)], [1, c(0.4, 0.05, 120)]] },
      { kind: "glow", at: { x: 0.08, y: 0.585 }, r: 0.6, color: c(0.9, 0.09, 95), strength: 0.45, squash: 0.42 },
      { kind: "disc", disc: { kind: "sun", at: { x: 0.08, y: 0.574 }, r: 0.03, color: c(0.97, 0.045, 98), halo: 5, haloColor: c(0.88, 0.1, 95) } },
      {
        kind: "water",
        horizon: 0.6,
        far: c(0.74, 0.07, 103),
        near: c(0.3, 0.05, 125),
        shimmer: c(0.92, 0.06, 100),
        glint: { x: 0.08, width: 0.03, color: c(0.95, 0.07, 95) },
        bars: { count: 9, color: c(0.33, 0.05, 118) },
      },
      { kind: "posts", from: { x: -0.21, y: 0.95 }, to: { x: 0.03, y: 0.615 }, count: 10, color: c(0.17, 0.025, 120) },
    ],
    type: { place: "bottom", align: "start", size: 0.112, weight: 600, color: c(0.97, 0.03, 100), lines: ["Low Tide", "Country"] },
  }),

  entry("The Long Orbit", 2024, {
    seed: 23,
    layers: [
      { kind: "sky", stops: [[0, c(0.14, 0.055, 282)], [0.55, c(0.19, 0.075, 276)], [1, c(0.13, 0.05, 270)]] },
      { kind: "stars", count: 260, color: c(0.96, 0.02, 260), top: 0, bottom: 0.8 },
      { kind: "glow", at: { x: -0.2, y: 0.32 }, r: 0.7, color: c(0.38, 0.1, 282), strength: 0.25 },
      { kind: "orbit", at: { x: 0.32, y: 1.36 }, rx: 1.25, ry: 0.86, tilt: -10, color: c(0.6, 0.06, 270) },
      { kind: "planet", at: { x: 0.32, y: 1.36 }, r: 0.8, body: c(0.1, 0.03, 272), limb: c(0.74, 0.15, 58), light: -125, glow: 1 },
      { kind: "orbit", at: { x: 0.32, y: 1.36 }, rx: 1.02, ry: 0.62, tilt: -14, color: c(0.86, 0.04, 260), dash: 0.005, body: { t: 0.705, r: 0.0065, color: c(0.98, 0.03, 80) } },
    ],
    type: { place: "top", align: "centre", size: 0.05, weight: 500, upper: true, track: 0.34, color: c(0.93, 0.02, 270) },
  }),

  entry("Glasswater", 2021, {
    seed: 37,
    layers: [
      { kind: "sky", stops: [[0, c(0.2, 0.045, 232)], [0.45, c(0.4, 0.085, 210)], [0.72, c(0.3, 0.07, 214)], [1, c(0.15, 0.04, 226)]] },
      { kind: "glow", at: { x: -0.04, y: 0.46 }, r: 0.75, color: c(0.7, 0.11, 196), strength: 0.42, squash: 0.62 },
      { kind: "ripples", at: { x: -0.04, y: 0.46 }, count: 34, spacing: 0.016, color: c(0.92, 0.07, 195), wobble: 0.09 },
    ],
    type: { place: "bottom", align: "centre", size: 0.1, weight: 500, color: c(0.96, 0.03, 200), credit: true },
  }),

  entry("North of Ember", 2022, {
    seed: 41,
    layers: [
      { kind: "sky", stops: [[0, c(0.13, 0.03, 255)], [0.38, c(0.19, 0.045, 262)], [0.57, c(0.42, 0.13, 38)], [0.66, c(0.62, 0.17, 50)], [1, c(0.3, 0.1, 35)]] },
      { kind: "glow", at: { x: 0.12, y: 0.66 }, r: 0.75, color: c(0.62, 0.19, 42), strength: 0.5, squash: 0.48 },
      {
        kind: "ridges",
        count: 5,
        top: 0.6,
        bottom: 0.95,
        far: c(0.26, 0.07, 36),
        near: c(0.075, 0.012, 260),
        haze: c(0.46, 0.13, 40),
        roughness: 0.55,
        amplitude: 0.1,
        rim: c(0.78, 0.16, 52),
      },
      { kind: "sparks", count: 70, color: c(0.78, 0.17, 58), from: 0.85, to: 0.4 },
    ],
    type: { place: "top", align: "start", size: 0.135, weight: 600, color: c(0.96, 0.02, 60), lines: ["North", "of Ember"] },
  }),

  entry("Paper Lanterns", 2020, {
    seed: 53,
    layers: [
      { kind: "sky", stops: [[0, c(0.12, 0.03, 290)], [0.5, c(0.19, 0.045, 312)], [0.86, c(0.27, 0.055, 338)], [1, c(0.2, 0.04, 335)]] },
      { kind: "glow", at: { x: 0.04, y: 0.72 }, r: 0.85, color: c(0.55, 0.14, 58), strength: 0.28, squash: 0.6 },
      { kind: "lanterns", count: 70, top: 0.1, bottom: 0.9, core: c(0.88, 0.13, 85), edge: c(0.62, 0.17, 55), glow: c(0.72, 0.16, 66) },
      { kind: "ridges", count: 1, top: 0.95, bottom: 0.95, far: c(0.09, 0.03, 320), near: c(0.09, 0.03, 320), haze: c(0.2, 0.05, 330), roughness: 0.45, amplitude: 0.03 },
    ],
    type: { place: "top", align: "centre", size: 0.088, weight: 600, color: c(0.96, 0.04, 85) },
  }),

  entry("Salt and Signal", 2025, {
    seed: 67,
    layers: [
      { kind: "sky", stops: [[0, c(0.19, 0.035, 252)], [0.4, c(0.33, 0.05, 242)], [0.64, c(0.57, 0.05, 228)], [1, c(0.2, 0.04, 245)]] },
      { kind: "glow", at: { x: -0.1, y: 0.64 }, r: 0.65, color: c(0.76, 0.05, 222), strength: 0.28, squash: 0.3 },
      { kind: "water", horizon: 0.64, far: c(0.44, 0.05, 232), near: c(0.16, 0.04, 246), shimmer: c(0.8, 0.04, 225) },
      { kind: "fog", y: 0.64, height: 0.05, color: c(0.64, 0.04, 228), density: 0.22 },
      { kind: "beacon", at: { x: 0.2, y: 0.71 }, height: 0.2, color: c(0.1, 0.02, 250), beam: c(0.94, 0.045, 92), angle: 193, spread: 3.5 },
    ],
    type: { place: "bottom", align: "start", size: 0.105, weight: 600, color: c(0.96, 0.015, 230), lines: ["Salt and", "Signal"], credit: true },
  }),

  entry("Harbour Weather", 2019, {
    seed: 71,
    layers: [
      { kind: "sky", stops: [[0, c(0.7, 0.03, 182)], [0.5, c(0.66, 0.045, 172)], [0.74, c(0.6, 0.045, 168)], [1, c(0.28, 0.035, 188)]] },
      { kind: "fog", y: 0.56, height: 0.24, color: c(0.76, 0.03, 172), density: 0.35 },
      { kind: "cranes", base: 0.75, count: 7, near: c(0.2, 0.03, 192), far: c(0.6, 0.035, 176) },
      { kind: "water", horizon: 0.755, far: c(0.5, 0.04, 176), near: c(0.22, 0.035, 190), shimmer: c(0.82, 0.03, 170) },
      { kind: "fog", y: 0.74, height: 0.06, color: c(0.72, 0.03, 172), density: 0.38 },
      { kind: "rain", count: 340, angle: 14, color: c(0.92, 0.02, 172), length: 0.06 },
    ],
    vignette: 0.28,
    type: { place: "top", align: "centre", size: 0.046, weight: 500, upper: true, track: 0.3, color: c(0.22, 0.03, 192), credit: true },
  }),

  entry("The Ninth Lamp", 2024, {
    seed: 83,
    layers: [
      { kind: "sky", stops: [[0, c(0.075, 0.02, 25)], [0.45, c(0.12, 0.05, 26)], [1, c(0.065, 0.02, 25)]] },
      { kind: "glow", at: { x: 0, y: 0.42 }, r: 0.95, color: c(0.5, 0.2, 27), strength: 0.5 },
      { kind: "floor", y: 0.78, color: c(0.1, 0.04, 25), edge: c(0.62, 0.2, 30), light: { x: 0, width: 0.55, color: c(0.46, 0.19, 27) } },
      { kind: "bulb", at: { x: 0, y: 0.42 }, r: 0.026, color: c(0.62, 0.24, 28), cord: c(0.05, 0.01, 25), glow: 1 },
    ],
    type: { place: "bottom", align: "centre", size: 0.07, weight: 500, upper: true, track: 0.28, color: c(0.94, 0.03, 30), credit: true },
  }),

  entry("Quiet Arithmetic", 2021, {
    seed: 97,
    layers: [
      { kind: "sky", stops: [[0, c(0.25, 0, 0)], [1, c(0.17, 0, 0)]] },
      { kind: "dots", at: { x: 0, y: 0.56 }, cols: 7, rows: 9, gap: 0.068, r: 0.021, color: c(0.5, 0, 0), fill: c(0.93, 0, 0), filled: (col, row) => col < row - 1 },
    ],
    grain: 0.06,
    type: { place: "top", align: "start", size: 0.07, weight: 500, color: c(0.93, 0, 0), lines: ["Quiet", "Arithmetic"], credit: true },
  }),

  entry("Fieldnotes", 2022, {
    seed: 101,
    layers: [
      { kind: "sky", stops: [[0, c(0.968, 0.012, 95)], [1, c(0.94, 0.016, 88)]] },
      { kind: "ruled", gap: 0.036, color: c(0.89, 0.018, 240), margin: { x: -0.24, color: c(0.84, 0.05, 22) } },
      { kind: "sketch", y: 0.66, color: c(0.32, 0.01, 90), marks: 5, sprig: c(0.55, 0.08, 140) },
    ],
    vignette: 0.06,
    grain: 0.035,
    type: { place: "bottom", align: "start", size: 0.075, weight: 500, color: c(0.24, 0.01, 90), credit: true },
  }),

  entry("Sodium Nights", 2023, {
    seed: 113,
    layers: [
      { kind: "sky", stops: [[0, c(0.11, 0.025, 242)], [0.38, c(0.16, 0.03, 236)], [0.52, c(0.32, 0.08, 58)], [0.56, c(0.42, 0.11, 62)], [1, c(0.1, 0.02, 240)]] },
      { kind: "stars", count: 40, color: c(0.9, 0.02, 240), top: 0, bottom: 0.35 },
      { kind: "glow", at: { x: 0, y: 0.555 }, r: 0.55, color: c(0.58, 0.15, 62), strength: 0.45, squash: 0.4 },
      { kind: "floor", y: 0.56, color: c(0.085, 0.015, 240), edge: c(0.45, 0.11, 62) },
      {
        kind: "road",
        vanish: { x: 0, y: 0.56 },
        width: 0.24,
        surface: c(0.15, 0.02, 240),
        line: c(0.78, 0.1, 80),
        lamps: { count: 9, head: c(0.8, 0.17, 66), post: c(0.07, 0.01, 240), glow: 1 },
      },
    ],
    type: { place: "top", align: "centre", size: 0.092, weight: 600, color: c(0.96, 0.03, 75) },
  }),

  entry("Cobalt Hours", 2020, {
    seed: 127,
    layers: [
      { kind: "sky", stops: [[0, c(0.29, 0.15, 267)], [0.72, c(0.38, 0.17, 264)], [1, c(0.3, 0.15, 266)]] },
      { kind: "floor", y: 0.72, color: c(0.24, 0.13, 266), edge: c(0.52, 0.15, 262) },
      { kind: "arch", at: { x: -0.02, y: 0.72 }, w: 0.2, h: 0.38, wall: c(0.34, 0.16, 265), opening: c(0.88, 0.07, 250), spill: c(0.7, 0.12, 255) },
    ],
    type: { place: "bottom", align: "centre", size: 0.072, weight: 500, upper: true, track: 0.22, color: c(0.96, 0.02, 260), credit: true },
  }),

  entry("The Drowned Choir", 2025, {
    seed: 131,
    layers: [
      { kind: "sky", stops: [[0, c(0.5, 0.09, 280)], [0.2, c(0.34, 0.1, 290)], [0.6, c(0.18, 0.08, 300)], [1, c(0.1, 0.04, 305)]] },
      { kind: "shafts", from: { x: -0.15, y: -0.25 }, count: 9, spread: 42, color: c(0.86, 0.06, 280), length: 1.3 },
      { kind: "motes", count: 130, color: c(0.86, 0.05, 285), top: 0.1, bottom: 0.92, size: 0.0016 },
      { kind: "ridges", count: 2, top: 0.89, bottom: 0.95, far: c(0.15, 0.05, 300), near: c(0.08, 0.03, 300), haze: c(0.25, 0.07, 295), roughness: 0.5, amplitude: 0.02 },
      { kind: "figures", x: 0.02, spread: 0.4, base: 0.915, count: 9, color: c(0.07, 0.03, 300), height: 0.12 },
    ],
    type: { place: "top", align: "start", size: 0.1, weight: 600, color: c(0.96, 0.03, 290), lines: ["The Drowned", "Choir"] },
  }),

  entry("Little Apogee", 2019, {
    seed: 139,
    layers: [
      { kind: "sky", stops: [[0, c(0.25, 0.08, 290)], [0.35, c(0.45, 0.13, 330)], [0.62, c(0.68, 0.14, 5)], [0.82, c(0.8, 0.1, 40)]] },
      { kind: "stars", count: 30, color: c(0.95, 0.02, 300), top: 0, bottom: 0.3 },
      { kind: "planet", at: { x: -0.1, y: 2.1 }, r: 1.25, body: c(0.16, 0.04, 300), limb: c(0.86, 0.08, 40), light: -90, glow: 0.4 },
      { kind: "trajectory", from: { x: -0.45, y: 0.9 }, apex: { x: 0.08, y: 0.22 }, color: c(0.97, 0.02, 0), body: { r: 0.011, color: c(0.99, 0.01, 90) } },
    ],
    type: { place: "top", align: "start", size: 0.1, weight: 600, color: c(0.96, 0.02, 20), lines: ["Little", "Apogee"] },
  }),

  entry("Winter Relay", 2022, {
    seed: 149,
    layers: [
      { kind: "sky", stops: [[0, c(0.36, 0.04, 265)], [0.4, c(0.55, 0.06, 310)], [0.6, c(0.76, 0.08, 350)], [0.62, c(0.84, 0.045, 350)], [1, c(0.68, 0.04, 280)]] },
      { kind: "disc", disc: { kind: "sun", at: { x: -0.12, y: 0.585 }, r: 0.028, color: c(0.96, 0.05, 40), halo: 4, haloColor: c(0.82, 0.09, 355) } },
      { kind: "ridges", count: 2, top: 0.605, bottom: 0.62, far: c(0.6, 0.05, 300), near: c(0.52, 0.05, 290), haze: c(0.75, 0.07, 345), roughness: 0.45, amplitude: 0.02 },
      { kind: "fog", y: 0.625, height: 0.04, color: c(0.86, 0.05, 350), density: 0.3 },
      { kind: "pylons", x: 0.24, dir: -1, base: 0.62, count: 6, color: c(0.22, 0.03, 280), height: 0.5 },
    ],
    type: { place: "top", align: "start", size: 0.1, weight: 600, color: c(0.97, 0.015, 340), lines: ["Winter", "Relay"] },
  }),

  entry("Orchard Line", 2021, {
    seed: 157,
    layers: [
      { kind: "sky", stops: [[0, c(0.62, 0.05, 235)], [0.42, c(0.88, 0.045, 110)]] },
      { kind: "glow", at: { x: -0.25, y: 0.4 }, r: 0.6, color: c(0.96, 0.06, 95), strength: 0.4 },
      { kind: "rows", vanish: { x: 0.05, y: 0.42 }, count: 7, ground: c(0.48, 0.11, 140), canopy: c(0.42, 0.12, 148), light: c(0.88, 0.08, 110) },
    ],
    type: { place: "bottom", align: "centre", size: 0.09, weight: 600, color: c(0.97, 0.02, 120), credit: true },
  }),
];

export function registerAllArtwork(): void {
  for (const e of artEntries) registerArtwork(e.id, e.recipe);
}
