import { prelude } from "./common";

export const maxGlows = 6;
export const maxPlanes = 2;
export const maxScrims = 8;

export const ambientFragment = (floatTargets: boolean): string => /* glsl */ `${prelude(floatTargets)}
uniform sampler2D uArtA;
uniform sampler2D uArtB;
uniform float uMix;
uniform float uArtGain;
uniform vec4 uCover;
uniform vec2 uAspect;
uniform vec4 uGlow[${maxGlows}];
uniform vec3 uGlowRgb[${maxGlows}];
uniform vec3 uGround;
uniform bool uLight;
uniform vec3 uStain;
in vec2 vUv;
out vec4 o;
void main() {
  vec2 v = vec2(vUv.x, 1. - vUv.y);
  vec2 iuv = v * uCover.xy + uCover.zw;
  vec3 e = mix(sampleBicubic(uArtA, iuv).rgb, sampleBicubic(uArtB, iuv).rgb, uMix) * uArtGain;
  vec2 p = v * uAspect;
  for (int i = 0; i < ${maxGlows}; i++) {
    vec4 g = uGlow[i];
    if (g.w <= 0.) continue;
    vec2 c = (g.xy - uCover.zw) / uCover.xy * uAspect;
    vec2 d = (p - c) / (g.z * vec2(1.3, 1.));
    e += uGlowRgb[i] * g.w * exp(-.5 * dot(d, d));
  }
  float fall = 1. - .6 * smoothstep(.4, 1., v.y);
  vec3 lin;
  if (uLight) {
    float m = max(max(e.r, e.g), e.b);
    vec3 n = e / max(m, 1e-5);
    float w = m / (m + uStain.x) * fall;
    lin = uGround * mix(vec3(1.), n, w * uStain.y) * (1. - uStain.z * w);
  } else {
    lin = uGround + e * fall;
  }
  o = store(lin, gl_FragCoord.xy);
}
`;

export const planeUniforms = /* glsl */ `
uniform int uPlaneN;
uniform vec4 uPlaneRect[${maxPlanes}];
uniform vec4 uPlaneCover[${maxPlanes}];
uniform vec4 uPlaneShape[${maxPlanes}];
uniform sampler2D uPlane0;
uniform sampler2D uPlane1;
float planeMask(vec2 css, int i) {
  vec4 r = uPlaneRect[i];
  vec4 s = uPlaneShape[i];
  vec2 local = css - r.xy;
  float d = sdRoundRect(local - r.zw * .5, r.zw * .5, s.x);
  float a = clamp(.5 - d, 0., 1.);
  return s.z > 0. ? a * (1. - smoothstep(r.w - s.z, r.w, local.y)) : a;
}
vec3 plane(vec3 under, vec2 css, int i, sampler2D tex) {
  float a = planeMask(css, i);
  if (a <= 0.) return under;
  vec4 r = uPlaneRect[i];
  vec2 uv = ((css - r.xy) / r.zw) * uPlaneCover[i].xy + uPlaneCover[i].zw;
  vec3 art = texture(tex, uv).rgb * (1. - uPlaneShape[i].y);
  return mix(under, art, a);
}
vec3 planes(vec3 c, vec2 css) {
  if (uPlaneN > 0) c = plane(c, css, 0, uPlane0);
  if (uPlaneN > 1) c = plane(c, css, 1, uPlane1);
  return c;
}
`;

export const sceneFragment = (floatTargets: boolean): string => /* glsl */ `${prelude(floatTargets)}
uniform sampler2D uAmbient;
uniform vec2 uCss;
${planeUniforms}
in vec2 vUv;
out vec4 o;
void main() {
  vec3 c = load(sampleBicubic(uAmbient, vUv));
  vec2 css = vec2(vUv.x, 1. - vUv.y) * uCss;
  o = store(planes(c, css), gl_FragCoord.xy);
}
`;

export const downFragment = (floatTargets: boolean): string => /* glsl */ `${prelude(floatTargets)}
uniform sampler2D uSrc;
uniform vec2 uHalf;
in vec2 vUv;
out vec4 o;
vec3 s(vec2 uv) { return load(texture(uSrc, uv)); }
void main() {
  vec3 c = s(vUv) * 4.;
  c += s(vUv - uHalf);
  c += s(vUv + uHalf);
  c += s(vUv + vec2(uHalf.x, -uHalf.y));
  c += s(vUv - vec2(uHalf.x, -uHalf.y));
  o = store(c / 8., gl_FragCoord.xy);
}
`;

export const upFragment = (floatTargets: boolean): string => /* glsl */ `${prelude(floatTargets)}
uniform sampler2D uSrc;
uniform vec2 uHalf;
in vec2 vUv;
out vec4 o;
vec3 s(vec2 uv) { return load(texture(uSrc, uv)); }
void main() {
  vec2 h = uHalf;
  vec3 c = s(vUv + vec2(-h.x * 2., 0.));
  c += s(vUv + vec2(-h.x, h.y)) * 2.;
  c += s(vUv + vec2(0., h.y * 2.));
  c += s(vUv + vec2(h.x, h.y)) * 2.;
  c += s(vUv + vec2(h.x * 2., 0.));
  c += s(vUv + vec2(h.x, -h.y)) * 2.;
  c += s(vUv + vec2(0., -h.y * 2.));
  c += s(vUv + vec2(-h.x, -h.y)) * 2.;
  o = store(c / 12., gl_FragCoord.xy);
}
`;

export const screenFragment = (floatTargets: boolean): string => /* glsl */ `${prelude(floatTargets)}
uniform sampler2D uScene;
uniform vec2 uCss;
uniform float uGroundAt;
uniform float uStageAt;
uniform bool uFloor;
uniform float uCap;
uniform bool uOpen;
uniform int uScrimN;
uniform vec4 uScrim[${maxScrims}];
${planeUniforms}
in vec2 vUv;
out vec4 o;
float ceilingAt(vec2 css) {
  if (!uOpen) return uGroundAt;
  float m = 0.;
  for (int i = 0; i < ${maxScrims}; i++) {
    if (i >= uScrimN) break;
    vec4 r = uScrim[i];
    float d = sdRoundRect(css - r.xy - r.zw * .5, r.zw * .5, 12.);
    m = max(m, 1. - smoothstep(0., 48., d));
  }
  return mix(uStageAt, uGroundAt, m);
}
void main() {
  vec2 css = vec2(vUv.x, 1. - vUv.y) * uCss;
  vec3 lin = planes(load(sampleBicubic(uScene, vUv)), css);
  vec3 t = toneMap(lin, ceilingAt(css), uFloor, uCap);
  o = vec4(ditherSrgb(linearToSrgb(t), gl_FragCoord.xy), 1.);
}
`;
