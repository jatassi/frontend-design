# Liquid Glass on the web: methods, engine support, and what to build on

Research date: 2026-11-29. Current releases on that date, per [MDN browser-compat-data](https://github.com/mdn/browser-compat-data/tree/main/browsers): Chrome 158 (2026-11-17), Firefox 161 (2026-11-24), Safari and Safari iOS 27.2 (2026-10-26), Safari 27.3 in beta.

Source links to engine code point at `main` as read on 2026-11-29; line numbers will drift.

## Decision

Build on two methods, not one, and pick per surface by what sits behind it:

1. **Where the backdrop is our own WebGL canvas** (sidebar, page panel, anything over the light field or a poster we draw as a texture): draw the glass in the same WebGL2 context, sampling the field with an SDF-driven refraction offset, a mip-level frost, a light-direction specular and a measured tint. This is the only method that gives the same real refraction in Chromium, Firefox, Safari macOS and Safari iOS, and it costs a few texture reads per pixel of glass.
2. **Where the backdrop is live DOM** (top bar, bottom tab bar, menus, sheets, toasts): CSS `backdrop-filter` frost plus a CSS rim and specular everywhere, and, in desktop and Android Chromium only, an added `backdrop-filter: url(#lens)` displacement. Safari (every iOS browser) and Firefox get no refraction there, only frost, tint, rim and specular.

This matches the owner's suspicion, with four corrections:

- The progressive enhancement can't be gated with `@supports`. Every engine parses `backdrop-filter: url(#x)`, and Safari and Firefox then drop the **whole** declaration, blur included (evidence under method 1). Gate it in script on the engine, and keep the frost-only declaration as the default.
- There is a documented way to refract live DOM in Safari: `filter: url()` on the content itself or on a clone of it (method 3). It works in Safari 26.4 and later, but WebKit runs those SVG primitives on the CPU, and the lens only sees DOM it wraps or copies. For a full-width bar over scrolling content it is the wrong tool. Use it only for small lenses over content they own (switch thumbs, slider knobs, a loupe).
- Apple's own top bars don't refract. They use a *scroll edge effect* that blurs and fades or dims content as it scrolls under, and they put lensing on the floating controls ([Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass), [WWDC25 219](https://developer.apple.com/videos/play/wwdc2025/219/)). So the top bar's Safari path, a frost with a scroll-edge gradient, is the Apple look, not a fallback.
- HTML-in-canvas shipped in Chrome 157, but Safari has it only behind an off-by-default flag and Firefox not at all. It also requires the content to live inside the canvas. It adds nothing that SVG backdrop displacement doesn't already give Chromium, so don't build on it yet.

## What Apple's Liquid Glass does optically

Apple publishes no shader, only behavior. From Apple's own material:

| Property | Apple's description | Source |
|---|---|---|
| Lensing at the edge | "The primary way Liquid Glass visually defines itself is through something called Lensing." "Dynamically bends, shapes, and concentrates light in real time." Objects "materialize in and out by gradually modulating the light bending and lensing" instead of fading. | [WWDC25 219](https://developer.apple.com/videos/play/wwdc2025/219/) |
| Frost | The regular variant "blurs and adjusts the luminosity of background content to maintain legibility". The clear variant is "highly translucent". | [HIG: Materials](https://developer.apple.com/design/human-interface-guidelines/materials) |
| Size-dependent thickness | Larger glass "simulate[s] a thicker, more substantial material", with "deeper, richer shadows, … more pronounced lensing and refraction effects, and a softer scattering of light". | WWDC25 219 |
| Specular highlights | "Light sources inside of this environment shine on the material producing highlights that respond to geometry." Lights move on interactions, and "in some cases, the lighting responds to device motion". | WWDC25 219 |
| Light spill | "Light from colorful content nearby can subtly spill onto its surface", into the shadow too. | WWDC25 219 |
| Adaptive shadow | Shadow opacity rises over text and falls over a solid light background. | WWDC25 219 |
| Adaptive tint and light/dark flip | "The amount of tint and the dynamic range shift" for legibility. Small elements (nav bars, tab bars) "flip from light to dark based on the background". Bigger elements (menus, sidebars) adapt but don't flip. Glyphs on top flip with them. A chosen tint "generates a range of tones that are mapped to content brightness underneath". | WWDC25 219 |
| Legibility dimming | The clear variant needs a dimming layer: "consider adding a dark dimming layer of 35% opacity" over bright content. | [HIG: Materials](https://developer.apple.com/design/human-interface-guidelines/materials) |
| Scroll edge effect | As content scrolls under glass, it "gently dissolves the content into the background". Over dark content it "switch[es] to apply a subtle dimming instead". | WWDC25 219, [Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass) |
| Interaction glow | "The material illuminates from within as a form of feedback", spreading from the touch point. | WWDC25 219 |
| Accessibility | Reduce Transparency makes it "frostier". Increase Contrast makes it mostly black or white with a contrasting border. Reduce Motion "disables any elastic properties". | WWDC25 219 |
| Where it belongs | The navigation layer that floats above content (tab bars, sidebars, toolbars, menus, sheets), not the content layer. Use it "sparingly". | HIG: Materials |

How much of this each method reproduces:

| Property | 1. SVG backdrop lens (Chromium) | 2. CSS backdrop-filter | 3. `filter: url()` on content or clone | 4a. DOM snapshot + shader | 4b. Shader over our own canvas |
|---|---|---|---|---|---|
| Edge lensing | yes (8-bit map, ±128 px max) | no | yes | yes, of a stale copy | yes, float precision |
| Frost | yes (blur in the chain) | yes | yes | yes | yes (mip or blur pass) |
| Size-dependent thickness | regenerate the map per size | blur radius only | regenerate the map | yes | yes (uniforms) |
| Specular that follows a light | baked into the map, or a CSS layer on top | CSS gradient only, no geometry | baked into the map | yes | yes, per pixel from the SDF normal |
| Adaptive tint and flip | no pixel access, so heuristics | no pixel access | no | yes (from the texture) | yes (we know the field) |
| Adaptive shadow | no | no | no | possible | yes over the canvas |
| Live content | yes | yes | yes | no, re-capture needed | yes |
| Variable blur | stacked layers | stacked masked layers | no | yes | yes |

## Method 1: `backdrop-filter: url(#svg-filter)` with feDisplacementMap

**How it works.** A displacement map is computed in JS (distance to the rounded-rect edge, then a bezel height profile, then the Snell's-law offset) and written to a PNG data URL. An SVG `<filter>` loads it with `<feImage>` and moves backdrop pixels with `<feDisplacementMap>`, using R for x and G for y. 128 means no move, and `scale` sets the largest move in px. Kube's write-up derives the map from a surface function and Snell's law, and adds a second `feImage` for the specular, merged with `feBlend` ([kube.io article source](https://github.com/kube/kube.io/blob/main/app/data/articles/2025_10_04_liquid_glass_css_svg/article.mdx); the rendered page at kube.io was unreachable from here). Each channel is 8 bits, so "the displacement is limited to a range of -128 to 127 pixels". Also, "the backdrop-filter dimensions does not adjust automatically to the element size, so you need to ensure that your filter images fit the size of your elements" (same source).

```html
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <filter id="lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="frost"/>
    <feImage href="data:image/png;base64,…" x="0" y="0" width="360" height="64" result="map"/>
    <feDisplacementMap in="frost" in2="map" scale="24" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
</svg>
```
```js
// @supports can't tell: every engine parses url() here. iOS Chrome says CriOS/ and is WebKit.
const chromiumLens = /\bChrom(e|ium)\//.test(navigator.userAgent);
if (chromiumLens) bar.style.backdropFilter = 'url(#lens) saturate(1.5)';
```

**Support.**

| Engine | Status | Evidence |
|---|---|---|
| Chromium (desktop, Android) | Works since `backdrop-filter` shipped in 76. Reference filters are built into compositor filter operations, with input "cropped to the their layer bounds with a mirror edge mode". | [paint_layer.cc L2620-2660](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/core/paint/paint_layer.cc#L2620-L2660), [BCD](https://github.com/mdn/browser-compat-data/blob/main/css/properties/backdrop-filter.json) |
| Firefox 161 | `url()` goes through WebRender's SVG filter graph. `feDisplacementMap` and `feImage` are disabled there (`gfx.webrender.svg-filter-effects.fedisplacementmap` and `.feimage` default `false`), which returns `BLOB_FALLBACK`. For backdrop filters that path sets `wrFilters = {}`, so **no filter at all** is applied, blur included. Filters built only from supported primitives (blur, color matrix, composite, flood, offset) do work. | [StaticPrefList.yaml L8504-8527](https://github.com/mozilla-firefox/firefox/blob/main/modules/libpref/init/StaticPrefList.yaml#L8504-L8527), [FilterInstance.cpp L907-916, L970-978](https://github.com/mozilla-firefox/firefox/blob/main/layout/svg/FilterInstance.cpp#L907-L916), [nsDisplayList.cpp L9018-9049](https://github.com/mozilla-firefox/firefox/blob/main/layout/painting/nsDisplayList.cpp#L9018-L9049) |
| Safari macOS 27.2 | Not supported. `m_canCompositeBackdropFilters = !style.backdropFilter().hasReferenceFilter() && …`: any `url()` in the list disables the **whole** backdrop filter. Backdrop filters only exist as Core Animation layers, and the comment says "This would clear the backdrop filters if we had a software implementation." | [RenderLayerBacking.cpp L1048-1051](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/rendering/RenderLayerBacking.cpp#L1048-L1051), [GraphicsLayerCA.cpp L970-989](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/platform/graphics/ca/GraphicsLayerCA.cpp#L970-L989) |
| Safari iOS 27.2 | Same engine, same result. This covers Chrome, Firefox and Edge on iOS, which are WebKit. | as above |

WebKit has an open bug on this, [245510](https://bugs.webkit.org/show_bug.cgi?id=245510), and a patch for `backdrop-filter: url()` was reported under [297770](https://bugs.webkit.org/show_bug.cgi?id=297770). I found both through search but could not open them (bugs.webkit.org was unreachable). WebKit `main` on 2026-11-29 still has the `hasReferenceFilter()` bail-out, so nothing has shipped. A Firefox regression, [1868479](https://bugzilla.mozilla.org/show_bug.cgi?id=1868479) ("Since FF 120, backdrop-filter no longer works with svg filters"), concerns the supported primitives, not displacement. I also found it through search and couldn't open it.

**What breaks.** The map is per size, so regenerate it on resize and at every corner radius. The lens can't pull pixels from outside the element's box: Chromium mirrors at the edge, so the rim shows mirrored backdrop rather than content beyond the box. Wide bars stretch one lens into an oval; [samasante/liquid-glass BROWSERS.md](https://github.com/samasante/liquid-glass/blob/main/BROWSERS.md) says "very wide panels (a dock-style bar) shouldn't use a single stretched displacement lens". Any ancestor with opacity < 1, a filter, a mask, a clip-path, a backdrop-filter or a mix-blend-mode is a Backdrop Root, so the glass sees nothing above it ([Filter Effects 2 source L229-236](https://github.com/w3c/csswg-drafts/blob/main/filter-effects-2/Overview.bs#L229-L236)).

**Cost.** GPU work in the compositor. In practice the displacement is cheap next to the blur, and the blur radius drives the cost.

## Method 2: plain CSS `backdrop-filter` with a CSS rim and specular

**How it works.** `backdrop-filter: blur() saturate() brightness()` frosts and lifts what's behind. A translucent background tints it. Inset shadows draw the rim, and a gradient on a pseudo-element draws the specular, with a conic gradient rotated by a `--light-angle` variable standing in for a moving light. It can't move pixels, so there is no refraction or magnification. At most the edge band can be blurred more or brightened through a second layer.

```css
.glass {
  position: relative;
  background: color-mix(in oklab, var(--tint) 16%, transparent);
  -webkit-backdrop-filter: blur(14px) saturate(1.7) brightness(1.04); /* Safari < 18 */
  backdrop-filter: blur(14px) saturate(1.7) brightness(1.04);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .5), inset 0 0 0 .5px rgb(255 255 255 / .22),
              0 10px 30px rgb(0 0 0 / .18);
}
.glass::after {                     /* rim specular; masks go on the pseudo, never on the glass or its ancestors */
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; pointer-events: none;
  background: conic-gradient(from var(--light-angle, 300deg), #fffb, #fff0 22%, #fff0 50%, #fff6 62%, #fff0 80%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
}
```

**Support.**

| Engine | Status | Evidence |
|---|---|---|
| Chromium | 76+ | [BCD backdrop-filter](https://github.com/mdn/browser-compat-data/blob/main/css/properties/backdrop-filter.json) |
| Firefox | 103+ ("Before Firefox 123, the property was not supported on systems with unknown GPU vendor") | BCD |
| Safari macOS | Unprefixed 18+, `-webkit-` 9+ | BCD |
| Safari iOS | Mirrors Safari | BCD |

**What breaks.**
- *Nested glass and parents with effects.* The spec samples only up to the nearest Backdrop Root, and a `backdrop-filter` element is itself one. A glass chip inside a glass panel therefore frosts only the panel's own content, and so does glass inside an ancestor with opacity < 1, a filter, a mask or a clip-path. The spec gives the reason: nested backdrop filters would otherwise need "exponential" re-paints ([Filter Effects 2 source L444-446](https://github.com/w3c/csswg-drafts/blob/main/filter-effects-2/Overview.bs#L444-L446)). Fixed, sticky and z-indexed elements are *not* Backdrop Roots (same source, L238-240), so sticky and fixed bars themselves are fine. Keep opacity fades and masks off the bar's ancestors, and fade the bar's children instead.
- *Masks.* Chromium hides a `backdrop-filter` element entirely while its mask image is invalid or still loading ([paint_property_tree_builder.cc L2321-2324](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/core/paint/paint_property_tree_builder.cc#L2321-L2324)). WebKit renders the backdrop as a separate Core Animation layer clipped to the border-radius or a shape path ([GraphicsLayerCA.cpp around L2950-3007](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/platform/graphics/ca/GraphicsLayerCA.cpp#L2950)). `corner-shape` was ignored until a fix landed on 2026-08-28 (commit `4b267e8636`). I couldn't establish from source whether a `mask-image` on the same element masks the WebKit backdrop layer. Test a masked progressive blur (stacked sibling layers, each with a `mask-image` gradient) on a device before relying on it.
- *Overflow and border-radius.* Duplicate [205019](https://bugs.webkit.org/show_bug.cgi?id=205019) (found through search, not opened) reports blur lost under a parent with `overflow: hidden` when only the unprefixed property is used. Ship both spellings for Safari before 18.
- *Safari 26+ toolbar tinting on iOS.* Safari colors its own chrome from fixed bars at the viewport edge, but its sampler "bail[s] immediately if we find an hit-test to an element with a backdrop filter" ([commit 8ad316d](https://github.com/WebKit/WebKit/commit/8ad316d5e199d82b9b8de009b2dda01309248ca4)). A full-viewport backdrop-filter container makes it extend the page background color instead ([commit fa5e369](https://github.com/WebKit/WebKit/commit/fa5e369db4a5feea900b82cd5d61245f0209a2ab)). With a glass top bar, Safari's own top area shows the page background color, not the bar. Set the `<html>` background to the canvas's dominant tone. Bug [319479](https://bugs.webkit.org/show_bug.cgi?id=319479), found through search and not opened, reports the same thing.
- *Animation.* Safari 27.3 beta moves time-based animations of `filter` and `backdrop-filter` into the remote layer tree ([Safari 27.3 beta notes](https://developer.apple.com/documentation/safari-release-notes/safari-27_3-release-notes)). Until that ships, animating blur radius runs on the main thread.

**Cost.** WebKit composites it on the GPU through Core Animation. The cost grows with area times blur radius times the number of layers. Animating the blur radius is the expensive part, so on iOS keep to a few glass layers on screen at once. Apple's SwiftUI guidance says the same of native glass: "Limit the use of Liquid Glass effects onscreen at the same time" ([Applying Liquid Glass to custom views](https://developer.apple.com/documentation/swiftui/applying-liquid-glass-to-custom-views)).

## Method 3: SVG `filter: url()` on the content, or on a clone of it

**How it works.** Apply the same displacement filter with `filter`, not `backdrop-filter`. There are three variants:

- (a) The lens wraps the content it bends. [samasante/liquid-glass](https://github.com/samasante/liquid-glass) "runs an SVG displacement filter on the element itself (`filter: url()`)".
- (b) The glass gets a clone of what's behind it (samasante's `refract={node}`).
- (c) The filter goes on the backdrop element, with the lens map positioned where the glass stands. [glisse 0.6.0](https://www.npmjs.com/package/glisse) documents this as "Content marked `data-glisse-backdrop` behind it is bent in every browser: filtered with the glass's lens placed where the glass stands … Over anything else, Chromium filters the live backdrop with the same lens, and other browsers keep the frost and the lit rim" (dist/index.js).

```js
// variant (c): lens map placed at the glass's position inside the backdrop element's filter
const r = glass.getBoundingClientRect(), c = backdrop.getBoundingClientRect();
feImage.setAttribute('x', r.left - c.left); feImage.setAttribute('y', r.top - c.top);
backdrop.style.filter = `url(#lens-${++version})`; // new id per change; WebKit cached by id before Safari 27
```

**Support.**

| Engine | Status | Evidence |
|---|---|---|
| Chromium | Works, GPU | samasante BROWSERS.md |
| Firefox | Works through the CPU fallback: `BLOB_FALLBACK` returns "filter chain is too complex for WebRender" and paints in software | [nsDisplayList.cpp L9140-9175](https://github.com/mozilla-firefox/firefox/blob/main/layout/painting/nsDisplayList.cpp#L9140-L9175) |
| Safari macOS and iOS | Works, in software. A reference filter is never composited (`!hasReferenceFilter`), and the CoreImage path for `feDisplacementMap`/`feImage` sits behind `AcceleratedFiltersEnabled`, which is `unstable` and defaults to `false`. Safari 26.4 "Fixed tiling gaps in CSS reference filters using `<feDisplacementMap>`", and Safari 27 fixed a `url(#id)` filter "not invalidated when the filter content changed". | [RenderLayerBacking.cpp L1024-1026](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/rendering/RenderLayerBacking.cpp#L1024-L1026), [UnifiedWebPreferences.yaml L167-174](https://github.com/WebKit/WebKit/blob/main/Source/WTF/Scripts/Preferences/UnifiedWebPreferences.yaml#L167-L174), [FEDisplacementMap.cpp L113-119](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/platform/graphics/filters/FEDisplacementMap.cpp#L113-L119), [Safari 26.4 notes](https://developer.apple.com/documentation/safari-release-notes/safari-26_4-release-notes), [Safari 27 notes](https://developer.apple.com/documentation/safari-release-notes/safari-27-release-notes) |

**Safari limits.** A WebKit filter region over 4096×4096 px of area, or with a side over 16384, is scaled down ([ImageBuffer.cpp L73-79](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/platform/graphics/ImageBuffer.cpp#L73-L79), [Filter.cpp L93-101](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/platform/graphics/filters/Filter.cpp#L93-L101)). Filtering a long scrolling column therefore blurs all of it. samasante reports the same ceiling in practice. A 2× source "silently drops the costlier passes (chroma + specular)", and changing the `feImage` href mid-drag made Safari "throttle the costly passes" (BROWSERS.md). glisse notes that "WebKit needs filters in bounding-box units", and that WebKit stretches a map across a long box and shifts the neutral middle by a pixel unless alpha fades the map out (dist/index.js).

**What breaks.** Variant (a) only bends the lens's own children. A clone in (b) is a second DOM: duplicate IDs and media, focus and accessibility to suppress (`inert`, `aria-hidden`), and the clone has to follow the scroll position. In variant (c), a filter on the scroll content turns every scroll frame into a software re-filter of that element in Safari and Firefox. The filter also makes the element a containing block for fixed descendants, and in Safari it moves the scroll sync of the lens to the main thread.

**Cost.** Cheap in Chromium. In Safari, CPU per repaint, proportional to the filtered area. That is fine for a 60×40 thumb and heavy for a 390×100 bar repainted on every scroll frame at 3× DPR.

## Method 4a: snapshot the DOM, refract the texture in WebGL or WebGPU

**How it works.** The library rasterizes the page, or a subtree of it, into a canvas, uploads that as a texture, and draws each glass in WebGL with SDF refraction, blur, dispersion and specular. Scroll works by offsetting texture coordinates into a whole-document snapshot. Dynamic content needs a re-capture.

```js
const snap = await htmlToImage.toCanvas(document.body, { pixelRatio: 1 });  // seconds on big pages
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, snap);
// per frame: uniform uScrollY = scrollY; sample snapshot at (fragPx + offset + vec2(0, uScrollY)) / snapSize
```

What the sources do:

- [liquidGL v3.0.0](https://github.com/naughtyduk/liquidGL/blob/main/scripts/liquidGL.js) ships its own Canvas2D DOM painter ("NaughtyDOM", re-drawing boxes and `fillText`). It clamps DPR to 2. It scales the whole-document snapshot to `MAX_TEXTURE_SIZE` (8192 assumed if unknown) and warns "snapshot area capped, resolution reduced". It re-captures registered dynamic elements at most every 250 ms (`RECAPTURE_INTERVAL_MS`) and videos per frame through `requestVideoFrameCallback`. It ignores `position: fixed` content "to prevent a known snapshotting bug on mobile browsers". Its README warns that "Safari can be unstable when the liquid element(s) are more than 50% of the viewport width or height" ([README](https://github.com/naughtyduk/liquidGL/blob/main/README.md)).
- [dashersw/liquid-glass-js](https://github.com/dashersw/liquid-glass-js/blob/main/container.js) calls `html2canvas(document.body, { scale: 1 })` once (blurry at 2× and 3×), opens a WebGL context per container, and passes `u_scrollY`.
- [ybouane/liquidglass](https://github.com/ybouane/liquidglass/blob/main/README.md) uses `html-to-image` (SVG `foreignObject`). It re-captures `data-dynamic` children every frame. Its README warns "Each LiquidGlass instance opens its own WebGL context. Browsers cap concurrent contexts (typically 16 system-wide)" and that capturing "is expensive".
- glisse, on WebKit, builds its own replica of the marked backdrop (backgrounds, images, `fillText` text) and refracts it in WebGL2 ("Whether this browser draws its lenses rather than filtering with them", dist/index.js).

**Support.** Runs wherever WebGL2 runs: Chrome 56, Firefox 51, Safari 15 ([BCD](https://github.com/mdn/browser-compat-data/blob/main/api/WebGL2RenderingContext.json)). The capture's fidelity is the library's, not the browser's.

**iOS limits (WebKit source).** At most 16 active WebGL contexts per page; past that "the oldest context will be lost" ([WebGLRenderingContextBase.cpp L195, L6104](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/html/canvas/WebGLRenderingContextBase.cpp#L195)). Canvas area capped at 8192×8192 device px on iOS, against 16384×16384 elsewhere ([CanvasBase.cpp L119-131](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/html/CanvasBase.cpp#L119-L131)). A 3× phone page 10,000 CSS px tall needs 30,000 device rows, so the snapshot gets downscaled. Safari 26 added WebGPU ([Safari 26 notes](https://developer.apple.com/documentation/safari-release-notes/safari-26-release-notes)), which helps nothing here.

**What breaks.** Stale or wrong text under the glass, missing cross-origin images (a tainted canvas can't be uploaded), webfonts that must be inlined, `foreignObject` quirks, and large memory. The underlying DOM keeps scrolling natively while the shader re-draws a copy, so momentum scroll on iOS drifts by a frame.

**Cost.** Capture takes 100 ms to seconds of main thread (ybouane: "typically 100–500 ms on a fresh page"), and tens to hundreds of MB of texture. Each re-capture is a jank risk.

## Method 4b: refract a backdrop we own (procedural canvas, posters as textures)

**How it works.** No capture. The light field is already a function we can evaluate, or a texture we already render. Each glass rect, read from the DOM, is drawn into the same WebGL2 canvas that renders the field, under the DOM element that holds the glass's text. The shader takes the rounded-rect SDF, turns distance into the bezel into a height and its slope into a sampling offset (lensing), reads the field at a mip level for frost, adds dispersion and a specular from the SDF normal against the light direction, and mixes in a tint derived from the field's own luminance there. The DOM element has a transparent background and **no** `backdrop-filter`, or the canvas would be frosted twice.

```glsl
#version 300 es
precision highp float;
uniform sampler2D uField;           // light field rendered at reduced resolution, mipmapped
uniform vec2 uViewport;             // device px
uniform vec4 uRect;                 // glass rect, device px, y flipped to GL's bottom-left origin
uniform float uRadius, uBezel, uRefract, uFrostLod;
uniform vec2 uLight;                // light direction, unit vector
uniform vec4 uTint;                 // rgb + strength, from field luminance under the panel
out vec4 o;
float sdRR(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q,0.)) + min(max(q.x,q.y),0.) - r; }
void main(){
  vec2 p = gl_FragCoord.xy - (uRect.xy + uRect.zw * .5);
  float d = sdRR(p, uRect.zw * .5, uRadius);                 // < 0 inside
  if (d > 0.) discard;
  vec2 e = vec2(1, 0);
  vec2 n = normalize(vec2(sdRR(p+e.xy,uRect.zw*.5,uRadius)-sdRR(p-e.xy,uRect.zw*.5,uRadius),
                          sdRR(p+e.yx,uRect.zw*.5,uRadius)-sdRR(p-e.yx,uRect.zw*.5,uRadius)));
  float t = clamp(-d / uBezel, 0., 1.);                       // 0 at rim, 1 on the flat top
  float slope = (1. - t) / max(sqrt(1. - (1.-t)*(1.-t)), .05); // circular convex bezel
  vec2 off = -n * min(slope, 4.) * uRefract * (1. - t);       // pull from further in
  vec3 c;
  c.r = textureLod(uField, (gl_FragCoord.xy + off * 1.02) / uViewport, uFrostLod).r;
  c.g = textureLod(uField, (gl_FragCoord.xy + off       ) / uViewport, uFrostLod).g;
  c.b = textureLod(uField, (gl_FragCoord.xy + off * 0.98) / uViewport, uFrostLod).b;
  float rim  = smoothstep(1.5, 0., -d);
  float spec = pow(max(dot(n, uLight), 0.), 6.) * (1. - t);
  o = vec4(mix(c, uTint.rgb, uTint.a) + rim * .25 + spec * .5, 1.);
}
```
```js
// one rAF drives both the DOM transforms and the canvas, so they land in the same frame
function frame(t) {
  const rects = panels.map(p => p.rect(t));      // computed, not read back with getBoundingClientRect when animating
  panels.forEach((p, i) => p.el.style.transform = p.transform(t));
  renderField(t); rects.forEach(drawGlass);
  requestAnimationFrame(frame);
}
```

**Support.** WebGL2 everywhere listed above, including every iOS browser. The output is the same in every engine because we do all the work.

**What breaks.** Only content inside the canvas gets refracted. DOM between the canvas and the glass won't appear in the refraction, so use this only where nothing DOM sits behind the glass. A poster drawn as a DOM `<img>` under a panel breaks it; draw that poster in the canvas instead. Keep rects in sync: CSS transitions and compositor-driven animations on iOS run off the main thread and get ahead of the canvas, so animate glass geometry from the same rAF, or keep it static. One context for the field and all glass stays well under WebKit's 16.

**Cost.** For each glass pixel, three texture reads plus SDF math. The field can render at half resolution because it's soft, and frost then comes almost free from the mip chain (`generateMipmap` once per frame on a small render target). Over the canvas, this is far cheaper than any SVG or snapshot path. For power, drop to 30 fps or freeze the field when it's idle or hidden (`visibilitychange`, `prefers-reduced-motion`).

## Method 5: native and emerging platform features

| Feature | Chromium | Firefox | Safari macOS | Safari iOS | Notes |
|---|---|---|---|---|---|
| HTML-in-canvas (`<canvas content="drawable">`, `drawElementImage`, `texElementSubImage2D`, `paint` event) | 157+ ([BCD](https://github.com/mdn/browser-compat-data/blob/main/api/CanvasRenderingContext2D.json), [web-features](https://github.com/web-platform-dx/web-features/blob/main/features/canvas-html.yml.dist)); `CanvasDrawElement` is `status: "stable"` with an origin trial name ([runtime_enabled_features.json5 L1161-1167](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/platform/runtime_enabled_features.json5#L1161-L1167)) | no | behind `HTMLInCanvasEnabled`, `status: testable`, default `false` ([UnifiedWebPreferences.yaml L2906-2913](https://github.com/WebKit/WebKit/blob/main/Source/WTF/Scripts/Preferences/UnifiedWebPreferences.yaml#L2906-L2913)); active work in 2026-07 to 2026-11 commits, including `texElementSubImage2D` | same as macOS | The content must be canvas descendants marked `drawable`. Cross-origin images, iframes and SVG `<feImage>` references are excluded from the snapshot. The explainer notes "unique implementation challenges in Gecko" ([WICG README](https://github.com/WICG/html-in-canvas/blob/main/README.md)). [liquid-dom](https://github.com/AndrewPrifer/liquid-dom/blob/main/README.md) builds on it and on WebGPU. |
| `-apple-visual-effect: -apple-system-glass-material` | no | no | not for web pages | not for web pages | Gated by the `useSystemAppearance` setting ([CSSProperties.json L14458-14505](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/css/CSSProperties.json#L14458)). That setting is an embedder preference, default `false`, enabled through the private `-[WKWebView _setUseSystemAppearance:]` "so that clients that use `WKWebView`s to mimic system UI" can use it ([commit 4d6fa2f](https://github.com/WebKit/WebKit/commit/4d6fa2fb29eea109f1fccdbf95e35e7fcec6003f)). Safari uses glass for its own media controls ([commit 6c51618](https://github.com/WebKit/WebKit/commit/6c51618a52)). |
| CSS `element()` | no | `-moz-element()` only | no | no | [caniuse data](https://github.com/Fyrd/caniuse/blob/main/features-json/css-element-function.json). In Firefox it could paint a live copy of the scroller into the bar for method 3b, but that's a single-engine curiosity. |
| CSS Paint API (Houdini) | yes | no | behind a flag | no | [caniuse data](https://github.com/Fyrd/caniuse/blob/main/features-json/css-paint-api.json). Worklets can't read page pixels, so it offers no refraction. |
| View Transitions snapshots | n/a | n/a | n/a | n/a | Snapshots exist only during a transition, and script can't read them. I found no documented glass technique built on them. |

## Recommendation for this project

All glass shares one optics vocabulary: bezel width, refraction strength, frost, dispersion, specular gain, light angle, tint, and thickness by size. Method 4b and the Chromium SVG lens both read from it, and the CSS baseline approximates it.

| Surface | Chromium (desktop, Android) | Firefox | Safari macOS | Safari iOS (every iOS browser) |
|---|---|---|---|---|
| Sidebar, page panel (over canvas only) | 4b shader | 4b shader | 4b shader | 4b shader |
| Top bar (DOM scrolls under) | 2 frost + scroll-edge fade, plus 1 lens on the bar's floating controls | 2 | 2 | 2 |
| Bottom tab bar (DOM scrolls under) | 2 + 1 lens on the bar, or on the selection capsule only | 2 | 2 | 2 |
| Menus, sheets, toasts (over DOM) | 2 + 1 lens | 2 | 2 | 2 |
| Small interactive lenses (switch thumb, slider knob) over content they own | 3a | 3a | 3a | 3a |

What each surface looks like on iOS Safari:

- **Sidebar and page panel.** True refraction of the light field at the bezel, frost, moving specular, and tint and light/dark flip computed from the field under the panel. Identical to desktop, since nothing in it depends on the engine. Render the field at about 0.5× the device pixel ratio and draw the glass at the full ratio, at most 2×.
- **Top bar.** Frost (`-webkit-backdrop-filter` and `backdrop-filter`, blur around 12–20 px plus saturate), a tint from a CSS variable, a 1 px inner rim and a conic specular whose `--light-angle` comes from the same light uniform as the canvas, and a scroll edge effect: a gradient sibling under the bar, never a mask on the bar's ancestors. Content passing under it is blurred and dimmed, not bent. This is Apple's own bar treatment. Toolbar tinting: Safari won't take the bar's color into its own chrome, so set the page background color to the canvas's dark base.
- **Bottom tab bar.** Same as the top bar. In Apple's version the lensing sits on the selection capsule and in the press glow. Reproduce the press glow with a radial gradient at the touch point. No refraction of the posters or text scrolling under it.
- **Menus, sheets, toasts.** Frost, tint, rim, specular, and a shadow that gets stronger over text. Text color is chosen from a tone the content under it declares (for example `data-tone` on sections) or from the field luminance, because the page can't read DOM pixels. No refraction.

Where the extra refraction appears, and when to stop chasing it:

- Desktop and Android Chromium get the SVG lens on DOM-backed surfaces. Gate it on `/\bChrom(e|ium)\//` (or `navigator.userAgentData.brands`) and add it on top of the frost declaration; never replace that declaration with it. One map per size bucket, and regenerate on `ResizeObserver`.
- For a poster that a panel or sheet sits over, draw the poster in the canvas, not as a DOM `<img>`. It then belongs to method 4b and refracts in every engine, iOS included. This is the only way to get real refraction over posters on iOS without CPU filters.
- Don't adopt DOM-snapshot libraries (4a) for the bars. They refract a stale copy, break on cross-origin posters, and on iOS fight the 8192² canvas cap and native momentum scrolling.
- Don't adopt HTML-in-canvas yet. Revisit when WebKit flips `HTMLInCanvasEnabled` to `preview` or `stable`, and even then it needs the scrolled content inside a canvas.

On real refraction of live DOM on iOS Safari at acceptable cost: there is no such method today. The only documented live method is `filter: url()` on the content or a clone (method 3). On iOS it runs in software, sees only DOM it wraps or copies, scales the filter down past 16.7 MP, and for a scrolling backdrop puts the scroll sync of the lens on the main thread. It is acceptable for content-sized lenses that own their content, which is how samasante and glisse use it. Neither library uses it for wide bars: samasante advises against stretching a lens across one, and glisse's other browsers "keep the frost and the lit rim".

## Sources I could not reach

These hosts were refused by the network proxy: kube.io (read through its [GitHub source](https://github.com/kube/kube.io) instead), aave.com ("Building glass for the web", cited by samasante and glisse), bugs.webkit.org, bugzilla.mozilla.org, developer.mozilla.org, caniuse.com (read through its [raw data](https://github.com/Fyrd/caniuse)), chromestatus.com, developer.chrome.com, webkit.org, drafts.fxtf.org (read through the [csswg-drafts source](https://github.com/w3c/csswg-drafts/blob/main/filter-effects-2/Overview.bs)) and wicg.github.io (read through the [README](https://github.com/WICG/html-in-canvas)). Bugs cited as "found through search" are known only from search-result snippets. I found no primary source for the "dictation-glow screenshot-first" trick. It is the generic method 4a. Statements about frame cost on iOS are reasoning from where the code runs (CPU or GPU), not measurements. Measure on an iPhone before committing to a method 3 lens.
