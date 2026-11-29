import { linearByte, toGamma } from "../palette/oklab";
import { artHeight, artWidth, type Art } from "./field-state";

export type ArtSource = ImageBitmap | HTMLCanvasElement | OffscreenCanvas | HTMLImageElement;

const sizeOf = (s: ArtSource): { w: number; h: number } =>
  s instanceof HTMLImageElement ? { w: s.naturalWidth, h: s.naturalHeight } : { w: s.width, h: s.height };

function canvas2d(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("This browser has no 2D canvas.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  return { canvas, ctx };
}

function downsample(source: ArtSource): ImageData {
  const { w, h } = sizeOf(source);
  const aspect = artWidth / artHeight;
  const cw = Math.min(w, h * aspect);
  const ch = cw / aspect;
  let from: CanvasImageSource = source;
  let sx = (w - cw) / 2;
  let sy = (h - ch) / 2;
  let sw = cw;
  let sh = ch;
  while (sw > artWidth * 2) {
    const nw = Math.max(artWidth, Math.round(sw / 2));
    const nh = Math.round(nw / aspect);
    const step = canvas2d(nw, nh);
    step.ctx.drawImage(from, sx, sy, sw, sh, 0, 0, nw, nh);
    from = step.canvas;
    sx = 0;
    sy = 0;
    sw = nw;
    sh = nh;
  }
  const out = canvas2d(artWidth, artHeight);
  out.ctx.drawImage(from, sx, sy, sw, sh, 0, 0, artWidth, artHeight);
  return out.ctx.getImageData(0, 0, artWidth, artHeight);
}

export function blurLinear(src: Float32Array, w: number, h: number, sigma: number): Float32Array {
  const radius = Math.ceil(sigma * 3);
  const kernel = Array.from({ length: radius * 2 + 1 }, (_, i) => Math.exp(-((i - radius) ** 2) / (2 * sigma * sigma)));
  const total = kernel.reduce((a, b) => a + b, 0);
  const weights = kernel.map((k) => k / total);
  const pass = (input: Float32Array, dx: number, dy: number): Float32Array => {
    const out = new Float32Array(input.length);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        for (let c = 0; c < 3; c++) {
          let sum = 0;
          for (let i = -radius; i <= radius; i++) {
            const xx = Math.min(w - 1, Math.max(0, x + i * dx));
            const yy = Math.min(h - 1, Math.max(0, y + i * dy));
            sum += (input[(yy * w + xx) * 4 + c] ?? 0) * (weights[i + radius] ?? 0);
          }
          out[(y * w + x) * 4 + c] = sum;
        }
    for (let i = 3; i < out.length; i += 4) out[i] = 1;
    return out;
  };
  return pass(pass(src, 1, 0), 0, 1);
}

export function artFromSource(source: ArtSource): Art {
  const data = downsample(source).data;
  const lin = new Float32Array(artWidth * artHeight * 4);
  for (let i = 0; i < data.length; i++) lin[i] = (i & 3) === 3 ? 1 : (linearByte[data[i] ?? 0] ?? 0);
  const blurred = blurLinear(lin, artWidth, artHeight, 2.6);
  const srgb = new Uint8ClampedArray(blurred.length);
  for (let i = 0; i < blurred.length; i++) srgb[i] = (i & 3) === 3 ? 255 : Math.round(toGamma(blurred[i] ?? 0) * 255);
  return { lin: blurred, srgb };
}
