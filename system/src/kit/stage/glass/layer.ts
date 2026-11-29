import type { LayerFrame, Rect, ScreenLayer } from "../gl/renderer";
import { artChroma } from "../../variant";
import { boundFor } from "../tone";
import { glassFragment, maxHeroes } from "./shader";
import type { Optics } from "./optics";

export interface GlassPane {
  rect: Rect;
  radius: number;
  optics: Optics;
}

export interface Hero {
  rect: Rect;
  fade: number;
}

export interface GlassScene {
  panes: readonly GlassPane[];
  heroes: readonly Hero[];
}

const lightDir = { x: -0.6, y: -0.8 };

export function createGlassLayer(read: () => GlassScene): ScreenLayer {
  return {
    draw(frame: LayerFrame) {
      const { panes, heroes } = read();
      if (panes.length === 0) return;
      const { gl, pyramid, input } = frame;
      const p = frame.programs.get(glassFragment(frame.prelude));
      gl.useProgram(p.program);
      const textures = [pyramid.scene, ...pyramid.levels];
      textures.forEach((target, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, target.tex);
        gl.uniform1i(p.uniform(`uL${i}`), i);
      });
      const W = gl.drawingBufferWidth;
      const H = gl.drawingBufferHeight;
      const dark = input.theme === "dark";
      frame.bindPlanes(p, textures.length);
      gl.uniform2f(p.uniform("uScreen"), W, H);
      gl.uniform2f(p.uniform("uCss"), frame.css.w, frame.css.h);
      gl.uniform1f(p.uniform("uDpr"), frame.dpr);
      gl.uniform2f(p.uniform("uLight"), lightDir.x, lightDir.y);
      gl.uniform1i(p.uniform("uFloor"), dark ? 0 : 1);
      gl.uniform1f(p.uniform("uCap"), dark ? input.mix.chroma.dark : input.mix.chroma.light);
      gl.uniform1f(p.uniform("uCeil"), boundFor(input.theme, "glass").at);
      gl.uniform1f(p.uniform("uRimCeil"), boundFor(input.theme, input.regions.openStage ? "stage" : "ground").at);
      gl.uniform1f(p.uniform("uHeroCeil"), boundFor(input.theme, "scrim").at);
      gl.uniform1f(p.uniform("uArtCeil"), input.bounds.art);
      gl.uniform1f(p.uniform("uArtCap"), artChroma);
      const hero = new Float32Array(maxHeroes * 4);
      const fade = new Float32Array(maxHeroes);
      heroes.slice(0, maxHeroes).forEach(({ rect: r, fade: f }, i) => {
        hero.set([r.x, r.y, r.w, r.h], i * 4);
        fade[i] = f;
      });
      gl.uniform1fv(p.uniform("uHeroFade"), fade);
      gl.uniform1i(p.uniform("uHeroN"), Math.min(heroes.length, maxHeroes));
      gl.uniform4fv(p.uniform("uHero"), hero);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.SCISSOR_TEST);
      for (const { rect, radius, optics: o } of panes) {
        const margin = o.shadow > 0 ? 36 : 1;
        const x0 = Math.max(0, Math.floor((rect.x - margin) * frame.dpr));
        const y0 = Math.max(0, Math.floor(H - (rect.y + rect.h + margin) * frame.dpr));
        const x1 = Math.min(W, Math.ceil((rect.x + rect.w + margin) * frame.dpr));
        const y1 = Math.min(H, Math.ceil(H - (rect.y - margin) * frame.dpr));
        if (x1 <= x0 || y1 <= y0) continue;
        gl.scissor(x0, y0, x1 - x0, y1 - y0);
        gl.uniform4f(p.uniform("uRect"), rect.x, rect.y, rect.w, rect.h);
        gl.uniform1f(p.uniform("uRadius"), Math.min(radius, rect.w / 2, rect.h / 2));
        gl.uniform1f(p.uniform("uBezel"), Math.min(o.bezel, rect.w / 2, rect.h / 2));
        gl.uniform1f(p.uniform("uRefract"), o.refract);
        gl.uniform1f(p.uniform("uLod"), o.lod);
        gl.uniform1f(p.uniform("uHeroLod"), o.heroLod);
        gl.uniform1f(p.uniform("uHeroTint"), o.heroTint);
        gl.uniform1f(p.uniform("uDisp"), o.disp);
        gl.uniform1f(p.uniform("uSat"), o.sat);
        gl.uniform1f(p.uniform("uRimClear"), o.rimClear);
        gl.uniform2f(p.uniform("uTint"), o.tone, o.tint);
        gl.uniform1f(p.uniform("uSpec"), o.spec);
        gl.uniform1f(p.uniform("uEdge"), o.edge);
        gl.uniform1f(p.uniform("uSheen"), o.sheen);
        gl.uniform1f(p.uniform("uShadow"), o.shadow);
        frame.fullscreen();
      }
      gl.disable(gl.SCISSOR_TEST);
      gl.disable(gl.BLEND);
    },
  };
}
