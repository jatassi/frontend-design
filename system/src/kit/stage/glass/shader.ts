import { planeUniforms } from "../gl/glsl/passes";

export const maxHeroes = 2;

export const glassFragment = (prelude: string): string => /* glsl */ `${prelude}
uniform sampler2D uL0;
uniform sampler2D uL1;
uniform sampler2D uL2;
uniform sampler2D uL3;
uniform sampler2D uL4;
uniform vec2 uScreen;
uniform vec2 uCss;
uniform float uDpr;
uniform vec4 uRect;
uniform float uRadius;
uniform float uBezel;
uniform float uRefract;
uniform float uLod;
uniform float uDisp;
uniform float uSat;
uniform float uRimClear;
uniform vec2 uTint;
uniform float uSpec;
uniform float uEdge;
uniform float uSheen;
uniform float uShadow;
uniform vec2 uLight;
uniform float uCeil;
uniform float uRimCeil;
uniform bool uFloor;
uniform float uCap;
uniform int uHeroN;
uniform vec4 uHero[${maxHeroes}];
uniform float uHeroFade[${maxHeroes}];
uniform float uHeroLod;
uniform float uHeroTint;
uniform float uHeroCeil;
uniform float uArtCeil;
uniform float uArtCap;
${planeUniforms}
out vec4 o;

vec3 rung(int i, vec2 uv, vec2 css) {
  if (i <= 0) return uPlaneN > 0 ? stageArt(load(texture(uL0, uv)), load(texture(uL4, uv)), css) : load(texture(uL0, uv));
  if (i == 1) return load(texture(uL0, uv));
  if (i == 2) return load(texture(uL1, uv));
  if (i == 3) return load(texture(uL2, uv));
  if (i == 4) return load(texture(uL3, uv));
  return load(texture(uL4, uv));
}

vec3 frost(vec2 css, float lod) {
  vec2 uv = clamp(vec2(css.x / uCss.x, 1. - css.y / uCss.y), vec2(0.), vec2(1.));
  float i = floor(lod);
  float f = lod - i;
  vec3 a = rung(int(i), uv, css);
  return f > .001 ? mix(a, rung(int(i) + 1, uv, css), f) : a;
}

float shape(vec2 p) { return sdRoundRect(p, uRect.zw * .5, uRadius); }

float deviation(float t) { return pow(1. - t, 1.6); }

float heroAt(vec2 css) {
  float m = 0.;
  for (int i = 0; i < ${maxHeroes}; i++) {
    if (i >= uHeroN) break;
    vec4 r = uHero[i];
    float d = sdRoundRect(css - r.xy - r.zw * .5, r.zw * .5, 0.);
    float f = uHeroFade[i] > 0. ? 1. - smoothstep(r.w - uHeroFade[i], r.w, css.y - r.y) : 1.;
    m = max(m, clamp(.5 - d, 0., 1.) * f);
  }
  return m;
}

void main() {
  vec2 css = vec2(gl_FragCoord.x, uScreen.y - gl_FragCoord.y) / uDpr;
  vec2 p = css - (uRect.xy + uRect.zw * .5);
  float d = shape(p);
  float cover = clamp(.5 - d * uDpr, 0., 1.);
  if (cover <= 0.) {
    float s = shape(p - vec2(0., 6.));
    float a = uShadow * (1. - smoothstep(-6., 26., s)) * smoothstep(0., 2., d);
    o = vec4(0., 0., 0., a);
    return;
  }
  vec2 e = vec2(.5, 0.);
  vec2 n = vec2(shape(p + e.xy) - shape(p - e.xy), shape(p + e.yx) - shape(p - e.yx));
  n = n / max(length(n), 1e-5);
  float t = uBezel > 0. ? clamp(-d / uBezel, 0., 1.) : 1.;
  float body = smoothstep(0., 1., t);
  vec2 off = -n * deviation(t) * uRefract;
  float hero = heroAt(css);
  float lod = mix(uLod, uHeroLod, hero) * mix(.05, 1., smoothstep(.15, 1., t));
  vec3 lin = vec3(
    frost(css + off * (1. + uDisp), lod).r,
    frost(css + off, lod).g,
    frost(css + off * (1. - uDisp), lod).b);
  vec3 lab = toOklab(max(lin, 0.));
  lab.yz *= uSat;
  float a = uTint.y * mix(1., uHeroTint, hero) * mix(uRimClear, 1., body);
  lab = mix(lab, vec3(uTint.x, 0., 0.), a);
  vec2 q = (css - uRect.xy) / max(uRect.z, uRect.w);
  lab.x += uSheen * (1. - smoothstep(0., .7, dot(q, vec2(.6, .8))));
  float open = hero * artOpen(css);
  float bound = mix(uRimCeil, mix(uCeil, mix(uHeroCeil, uArtCeil, open), hero), smoothstep(.2, .85, t));
  vec3 c = toneMap(fromOklab(lab), bound, uFloor, mix(uCap, uArtCap, open));
  float lit = dot(n, uLight);
  float face = pow(max(lit, 0.), 2.) + .5 * pow(max(-lit, 0.), 2.);
  float edge = exp(-max(-d, 0.) / uEdge) + pow(1. - t, 3.) * .15;
  c += uSpec * face * edge;
  vec3 srgb = clamp(ditherSrgb(linearToSrgb(c), gl_FragCoord.xy), 0., 1.);
  o = vec4(srgb * cover, cover);
}
`;
