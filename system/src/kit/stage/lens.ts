const svgNs = "http://www.w3.org/2000/svg";
const lensMaxSide = 480;

let host: SVGSVGElement | null = null;
const filters = new Set<string>();

function sdRoundRect(px: number, py: number, hx: number, hy: number, r: number): number {
  const qx = Math.abs(px) - hx + r;
  const qy = Math.abs(py) - hy + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

export interface LensMap {
  width: number;
  height: number;
  scale: number;
  rgba: Uint8ClampedArray<ArrayBuffer>;
}

export function lensMap(width: number, height: number, radius: number, bezel: number, refract: number): LensMap {
  const rgba = new Uint8ClampedArray(new ArrayBuffer(width * height * 4));
  const hx = width / 2;
  const hy = height / 2;
  const r = Math.min(radius, hx, hy);
  const b = Math.max(1, Math.min(bezel, hx, hy));
  const scale = refract * 2 + 2;
  const sd = (x: number, y: number): number => sdRoundRect(x - hx, y - hy, hx, hy, r);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const cx = x + 0.5;
      const cy = y + 0.5;
      const d = sd(cx, cy);
      const t = Math.min(1, Math.max(0, -d / b));
      const nx = sd(cx + 0.5, cy) - sd(cx - 0.5, cy);
      const ny = sd(cx, cy + 0.5) - sd(cx, cy - 0.5);
      const len = Math.hypot(nx, ny) || 1;
      const dev = d > 0 ? 0 : (1 - t) ** 1.6 * refract;
      const i = (y * width + x) * 4;
      rgba[i] = Math.round((-(nx / len) * dev / scale + 0.5) * 255);
      rgba[i + 1] = Math.round((-(ny / len) * dev / scale + 0.5) * 255);
      rgba[i + 2] = 128;
      rgba[i + 3] = 255;
    }
  return { width, height, scale, rgba };
}

function setAll(el: Element, attrs: Readonly<Record<string, string>>): void {
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
}

function svgHost(): SVGSVGElement {
  if (host?.isConnected) return host;
  host = document.createElementNS(svgNs, "svg");
  host.setAttribute("aria-hidden", "true");
  host.setAttribute("width", "0");
  host.setAttribute("height", "0");
  host.style.position = "absolute";
  host.style.pointerEvents = "none";
  document.body.append(host);
  filters.clear();
  return host;
}

const lensId = (width: number, height: number, radius: number): string => `lens-${width}x${height}r${Math.round(radius)}`;

function ensureFilter(width: number, height: number, radius: number): string {
  const bezel = Math.min(12, height / 2);
  const refract = Math.round(bezel * 0.6);
  const id = lensId(width, height, radius);
  const svg = svgHost();
  if (filters.has(id)) return id;
  const map = lensMap(width, height, radius, bezel, refract);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")?.putImageData(new ImageData(map.rgba, width, height), 0, 0);
  const filter = document.createElementNS(svgNs, "filter");
  filter.id = id;
  setAll(filter, { x: "0", y: "0", width: "100%", height: "100%", "color-interpolation-filters": "sRGB" });
  const image = document.createElementNS(svgNs, "feImage");
  setAll(image, { x: "0", y: "0", width: String(width), height: String(height), preserveAspectRatio: "none", result: "map" });
  image.setAttribute("href", canvas.toDataURL("image/png"));
  const displace = document.createElementNS(svgNs, "feDisplacementMap");
  setAll(displace, { in: "SourceGraphic", in2: "map", scale: String(map.scale), xChannelSelector: "R", yChannelSelector: "G" });
  filter.append(image, displace);
  svg.append(filter);
  filters.add(id);
  return id;
}

export function attachLens(el: HTMLElement): () => void {
  let lensed = false;
  let frame = 0;
  const apply = (settled: boolean): void => {
    cancelAnimationFrame(frame);
    const w = Math.round(el.offsetWidth);
    const h = Math.round(el.offsetHeight);
    if (w < 8 || h < 8 || w > lensMaxSide || h > lensMaxSide) {
      el.style.removeProperty("backdrop-filter");
      lensed = false;
      return;
    }
    const radius = Math.min(Number.parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
    if (settled || !lensed || filters.has(lensId(w, h, radius))) {
      el.style.setProperty("backdrop-filter", `url(#${ensureFilter(w, h, radius)}) blur(var(--glass-blur)) saturate(var(--glass-sat))`);
      lensed = true;
      return;
    }
    el.style.removeProperty("backdrop-filter");
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => apply(true));
    });
  };
  const ro = new ResizeObserver(() => apply(false));
  ro.observe(el);
  return () => {
    cancelAnimationFrame(frame);
    ro.disconnect();
    el.style.removeProperty("backdrop-filter");
  };
}
