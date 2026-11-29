import { prelude } from "../gl/glsl/common";

export const maxPath = 16;

export const shapes = { rim: 0, edge: 1, beam: 2 } as const;
export const kinds = { precious: 0, alive: 1, dangerous: 2 } as const;
export const edges = { top: 0, bottom: 1, left: 2, right: 3 } as const;

export const lightFragment = /* glsl */ `${prelude(false)}
uniform vec2 uOrigin;
uniform vec2 uDev;
uniform float uScale;
uniform vec2 uSize;
uniform float uRadius;
uniform float uPerim;
uniform int uKind;
uniform int uShape;
uniform int uEdge;
uniform vec2 uPath[${maxPath}];
uniform int uPathN;
uniform float uPathLen;
uniform vec3 uHue[3];
uniform int uHueN;
uniform vec4 uGain;
uniform float uBloom;
uniform float uWhite;
uniform float uLevel;
uniform float uRim;
uniform float uArc;
uniform float uHead;
uniform float uWash;
uniform float uWashAt;
uniform float uBreathe;
uniform float uDrift;
uniform float uExtent;
uniform float uPulse;
out vec4 o;

const float TAU = 6.2831853;

float rimAlong(vec2 q, vec2 hs, float r) {
  vec2 a = max(hs - r, 0.);
  float lc = 1.5707963 * r;
  float ly = 2. * a.y;
  float lx = 2. * a.x;
  vec2 e = abs(q) - a;
  float s;
  if (e.x > 0. && e.y > 0.) {
    vec2 v = q - sign(q) * a;
    if (q.x >= 0. && q.y < 0.) s = a.x + r * atan(v.x, -v.y);
    else if (q.x >= 0.) s = a.x + lc + ly + r * atan(v.y, v.x);
    else if (q.y >= 0.) s = a.x + 2. * lc + ly + lx + r * atan(-v.x, v.y);
    else s = a.x + 3. * lc + 2. * ly + lx + r * atan(-v.y, -v.x);
  } else if (e.x > e.y) {
    s = q.x > 0. ? a.x + lc + (q.y + a.y) : a.x + 3. * lc + ly + lx + (a.y - q.y);
  } else {
    s = q.y > 0. ? a.x + 2. * lc + ly + (a.x - q.x) : (q.x < 0. ? uPerim + q.x : q.x);
  }
  return fract(s / max(uPerim, 1.));
}

vec3 hueAt(float f) {
  if (uHueN <= 1) return uHue[0];
  float x = fract(f) * float(uHueN);
  int i = int(floor(x));
  int j = i + 1 >= uHueN ? 0 : i + 1;
  float k = smoothstep(0., 1., x - floor(x));
  return mix(uHue[i], uHue[j], k);
}

float gauss(float d, float s) { return exp(-d * d / (2. * s * s)); }

void main() {
  vec2 fc = gl_FragCoord.xy;
  vec2 local = vec2(fc.x, uDev.y - fc.y) / uScale;
  vec2 p = uOrigin + local;
  vec2 room = min(local, uDev / uScale - local);
  float win = smoothstep(0., 12., min(room.x, room.y));

  float sd;
  float along;
  float amount;
  float coreAmount = -1.;
  float inward = 7.;
  float hot = 0.;
  float wash = 0.;
  vec3 washHue = vec3(0.);

  if (uShape == 2) {
    float best = 1e9;
    float at = 0.;
    float acc = 0.;
    for (int i = 0; i < ${maxPath - 1}; i++) {
      if (i >= uPathN - 1) break;
      vec2 a = uPath[i];
      vec2 ab = uPath[i + 1] - a;
      float l = length(ab);
      float h = clamp(dot(p - a, ab) / max(l * l, 1e-4), 0., 1.);
      float d = length(p - a - ab * h);
      if (d < best) { best = d; at = acc + h * l; }
      acc += l;
    }
    sd = best;
    along = at / max(uPathLen, 1.);
    float front = uExtent * uPathLen;
    amount = .46 * smoothstep(front + 2., front - 12., at);
    if (uPulse >= 0.) {
      float tail = min(140., .5 * uPathLen);
      float x = uPulse * (uPathLen + tail) - at;
      float pulse = x >= 0. && x < tail ? smoothstep(0., 18., x) * pow(1. - x / tail, 1.6) : 0.;
      amount += .55 * pulse * smoothstep(front + 2., front - 12., at);
      hot = pulse * pulse;
    }
  } else if (uShape == 1) {
    float n = uEdge == 0 ? -p.y : uEdge == 1 ? p.y - uSize.y : uEdge == 2 ? -p.x : p.x - uSize.x;
    float t = uEdge < 2 ? p.x / uSize.x : p.y / uSize.y;
    sd = n;
    along = t;
    inward = 16.;
    float ends = smoothstep(0., .24, t) * smoothstep(1., .76, t);
    float lobe = .3 + .7 * smoothstep(-.2, 1., cos(TAU * (t * 1.2 - uDrift)));
    amount = uRim * ends * lobe * (.84 + .16 * uBreathe);
  } else {
    vec2 hs = uSize * .5;
    vec2 q = p - hs;
    sd = sdRoundRect(q, hs, uRadius);
    along = rimAlong(q, hs, uRadius);
    if (uKind == 0) {
      float x = fract(uHead + .875 - along) * uPerim;
      float tail = .3 * uPerim;
      float arc = x < tail ? smoothstep(0., 16., x) * pow(1. - x / tail, 1.8) : 0.;
      amount = uRim + uArc * arc;
      coreAmount = uRim * .25 + uArc * arc;
      hot = uArc * pow(arc, 3.);
      float inside = smoothstep(.5, -5., sd);
      float u = (p.x + .45 * p.y) / (uSize.x + .45 * uSize.y);
      float c = mix(-.3, 1.3, uWashAt);
      wash = uWash * gauss(u - c, .13) * inside;
      washHue = hueAt(u * .8 + .1);
    } else {
      float lobe = .22 + .78 * smoothstep(-.3, 1., cos(TAU * (along * 2. - uDrift)));
      amount = uRim * lobe * (.86 + .14 * uBreathe);
    }
  }

  float dc = uShape == 2 ? sd : sd + .75;
  float core = gauss(dc, .64) * uGain.x;
  float inner = (uShape == 2 ? exp(-sd / 2.6) : exp(-abs(sd) / (sd < 0. ? inward : 1.2))) * uGain.y;
  float bloom = gauss(sd, uBloom) * uGain.z * (1. + .3 * uBreathe);
  float aCore = core * (coreAmount < 0. ? amount : coreAmount);
  float aSoft = (inner + bloom) * amount;
  float aWash = wash * uGain.w;

  vec3 hue = hueAt(along + uDrift * .5);
  vec3 coreHue = mix(hue, vec3(1.), clamp(uWhite + hot * .5 * step(.01, uWhite), 0., 1.));
  float a = aCore + aSoft + aWash;
  vec3 col = (aCore * coreHue + aSoft * hue + aWash * washHue) / max(a, 1e-5);
  a = clamp(a * uLevel * win, 0., 1.);
  float ad = clamp(a + triangularNoise(fc) / 255. * min(1., a * 255.), 0., 1.);
  o = vec4(linearToSrgb(col) * ad, ad);
}
`;
