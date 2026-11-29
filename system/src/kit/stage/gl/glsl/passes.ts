import { prelude } from "./common";

export const maxGlows = 6;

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

export const screenFragment = (floatTargets: boolean): string => /* glsl */ `${prelude(floatTargets)}
uniform sampler2D uAmbient;
uniform float uGroundAt;
uniform bool uFloor;
uniform float uCap;
in vec2 vUv;
out vec4 o;
void main() {
  vec3 t = toneMap(load(sampleBicubic(uAmbient, vUv)), uGroundAt, uFloor, uCap);
  o = vec4(ditherSrgb(linearToSrgb(t), gl_FragCoord.xy), 1.);
}
`;
