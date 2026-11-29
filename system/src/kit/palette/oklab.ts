import type { Oklch } from "./palette";

export interface Lab {
  l: number;
  a: number;
  b: number;
}

export type Rgb = readonly [number, number, number];

export const toLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export const toGamma = (c: number): number => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export const linearByte: Float64Array = (() => {
  const t = new Float64Array(256);
  for (let i = 0; i < 256; i++) t[i] = toLinear(i / 255);
  return t;
})();

export function linearToLab(r: number, g: number, b: number): Lab {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

export function labToLinear({ l: L, a, b }: Lab): Rgb {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export const labToLch = ({ l, a, b }: Lab): Oklch => {
  const h = (Math.atan2(b, a) * 180) / Math.PI;
  return { l, c: Math.hypot(a, b), h: h < 0 ? h + 360 : h };
};

export const lchToLab = ({ l, c, h }: Oklch): Lab => {
  const r = (h * Math.PI) / 180;
  return { l, a: c * Math.cos(r), b: c * Math.sin(r) };
};

export const srgbToLch = (r: number, g: number, b: number): Oklch => labToLch(linearToLab(toLinear(r / 255), toLinear(g / 255), toLinear(b / 255)));

const inGamut = (rgb: Rgb): boolean => rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4);

export function lchToLinear(color: Oklch): Rgb {
  const l = Math.min(1, Math.max(0, color.l));
  let rgb = labToLinear(lchToLab({ ...color, l }));
  if (!inGamut(rgb)) {
    let lo = 0;
    let hi = color.c;
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(labToLinear(lchToLab({ l, c: mid, h: color.h })))) lo = mid;
      else hi = mid;
    }
    rgb = labToLinear(lchToLab({ l, c: lo, h: color.h }));
  }
  return [clamp01(rgb[0]), clamp01(rgb[1]), clamp01(rgb[2])];
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

export function lchToSrgb(color: Oklch): Rgb {
  const [r, g, b] = lchToLinear(color);
  return [toGamma(r) * 255, toGamma(g) * 255, toGamma(b) * 255];
}

export function mixLch(a: Oklch, b: Oklch, t: number): Oklch {
  const x = lchToLab(a);
  const y = lchToLab(b);
  return labToLch({ l: x.l + (y.l - x.l) * t, a: x.a + (y.a - x.a) * t, b: x.b + (y.b - x.b) * t });
}
