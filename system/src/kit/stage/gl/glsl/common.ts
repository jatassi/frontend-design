export const header = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
`;

export const fullscreenVertex = /* glsl */ `${header}
out vec2 vUv;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  vUv = p * .5 + .5;
  gl_Position = vec4(p, 0., 1.);
}
`;

export const colour = /* glsl */ `
vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(vec3(.04045), c));
}
vec3 linearToSrgb(vec3 c) {
  c = max(c, 0.);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(vec3(.0031308), c));
}
vec3 toOklab(vec3 c) {
  vec3 lms = vec3(
    .4122214708 * c.r + .5363325363 * c.g + .0514459929 * c.b,
    .2119034982 * c.r + .6806995451 * c.g + .1073969566 * c.b,
    .0883024619 * c.r + .2817188376 * c.g + .6299787005 * c.b);
  lms = sign(lms) * pow(abs(lms), vec3(1. / 3.));
  return vec3(
    .2104542553 * lms.x + .7936177850 * lms.y - .0040720468 * lms.z,
    1.9779984951 * lms.x - 2.4285922050 * lms.y + .4505937099 * lms.z,
    .0259040371 * lms.x + .7827717662 * lms.y - .8086757660 * lms.z);
}
vec3 fromOklab(vec3 lab) {
  vec3 lms = vec3(
    lab.x + .3963377774 * lab.y + .2158037573 * lab.z,
    lab.x - .1055613458 * lab.y - .0638541728 * lab.z,
    lab.x - .0894841775 * lab.y - 1.2914855480 * lab.z);
  lms = lms * lms * lms;
  return vec3(
    4.0767416621 * lms.x - 3.3077115913 * lms.y + .2309699292 * lms.z,
    -1.2684380046 * lms.x + 2.6097574011 * lms.y - .3413193965 * lms.z,
    -.0041960863 * lms.x - .7034186147 * lms.y + 1.7076147010 * lms.z);
}
float luminance(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
`;

export const sdf = /* glsl */ `
float sdRoundRect(vec2 p, vec2 halfSize, float r) {
  vec2 q = abs(p) - halfSize + r;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}
`;

export const dither = /* glsl */ `
float ign(vec2 px) { return fract(52.9829189 * fract(dot(px, vec2(.06711056, .00583715)))); }
float hash12(vec2 px) {
  vec3 p = fract(vec3(px.xyx) * .1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
float triangularNoise(vec2 px) { return ign(px) + hash12(px) - 1.; }
vec3 ditherSrgb(vec3 srgb, vec2 px) { return srgb + triangularNoise(px) / 255.; }
`;

export const bicubic = /* glsl */ `
vec4 sampleBicubic(sampler2D t, vec2 uv) {
  vec2 size = vec2(textureSize(t, 0));
  vec2 p = uv * size - .5;
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 f2 = f * f;
  vec2 f3 = f2 * f;
  vec2 w0 = (1. - 3. * f + 3. * f2 - f3) / 6.;
  vec2 w1 = (4. - 6. * f2 + 3. * f3) / 6.;
  vec2 w2 = (1. + 3. * f + 3. * f2 - 3. * f3) / 6.;
  vec2 w3 = f3 / 6.;
  vec2 g0 = w0 + w1;
  vec2 g1 = w2 + w3;
  vec2 h0 = (i - .5 + w1 / g0) / size;
  vec2 h1 = (i + 1.5 + w3 / g1) / size;
  return g0.y * (g0.x * texture(t, vec2(h0.x, h0.y)) + g1.x * texture(t, vec2(h1.x, h0.y)))
       + g1.y * (g0.x * texture(t, vec2(h0.x, h1.y)) + g1.x * texture(t, vec2(h1.x, h1.y)));
}
`;

export const tone = /* glsl */ `
const float KNEE = .8;
float compressL(float l, float at, bool isFloor) {
  if (!isFloor) {
    float k = KNEE * at;
    return l <= k ? l : k + (at - k) * (1. - exp(-(l - k) / (at - k)));
  }
  float depth = 1. - l;
  float m = 1. - at;
  float k = KNEE * m;
  return depth <= k ? l : 1. - (k + (m - k) * (1. - exp(-(depth - k) / (m - k))));
}
bool inGamut(vec3 c) { return all(greaterThanEqual(c, vec3(0.))) && all(lessThanEqual(c, vec3(1.))); }
vec3 fitChroma(float l, vec2 ab) {
  vec3 rgb = fromOklab(vec3(l, ab));
  if (!inGamut(rgb)) {
    float lo = 0.;
    float hi = 1.;
    for (int i = 0; i < 10; i++) {
      float mid = (lo + hi) * .5;
      bool ok = inGamut(fromOklab(vec3(l, ab * mid)));
      lo = ok ? mid : lo;
      hi = ok ? hi : mid;
    }
    rgb = fromOklab(vec3(l, ab * lo));
  }
  return clamp(rgb, 0., 1.);
}
vec3 toneMap(vec3 lin, float at, bool isFloor, float cap) {
  vec3 lab = toOklab(max(lin, 0.));
  float l = min(compressL(lab.x, at, isFloor), 1.);
  float c = length(lab.yz);
  vec2 ab = c > cap ? lab.yz * (cap / c) : lab.yz;
  return fitChroma(l, ab);
}
`;

export function storage(floatTargets: boolean): string {
  return floatTargets
    ? /* glsl */ `
vec4 store(vec3 lin, vec2 px) { return vec4(lin, 1.); }
vec3 load(vec4 t) { return t.rgb; }
`
    : /* glsl */ `
vec4 store(vec3 lin, vec2 px) { return vec4(ditherSrgb(linearToSrgb(lin), px), 1.); }
vec3 load(vec4 t) { return srgbToLinear(t.rgb); }
`;
}

export const prelude = (floatTargets: boolean): string => `${header}${colour}${sdf}${dither}${bicubic}${tone}${storage(floatTargets)}`;
