import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { getEnv, subscribeEnv } from "./env";
import type { Env } from "./model";
import { createStage } from "./stage";
import "./stage.css";

export { configureStage } from "./config";
export { Light, useLight, type LightProps } from "./light/react";

export function useEnv(): Env {
  return useSyncExternalStore(subscribeEnv, getEnv, getEnv);
}

function writeRootFlags(env: Env): void {
  const root = document.documentElement.dataset;
  root.stage = env.mode === "gl" ? "gl" : "css";
  root.motion = env.reduceMotion ? "reduce" : "full";
  root.transparency = env.reduceTransparency ? "reduce" : "full";
  root.device = env.device;
}

export function StageCanvas(): ReactNode {
  const env = useEnv();
  const canvas = useRef<HTMLCanvasElement>(null);
  const css = useRef<HTMLDivElement>(null);
  useEffect(() => writeRootFlags(env), [env]);
  useEffect(() => {
    if (!canvas.current || !css.current) return;
    return createStage().attach(canvas.current, css.current);
  }, []);
  return (
    <>
      <canvas ref={canvas} className="kit-stage" aria-hidden="true" />
      <div ref={css} className="kit-stage-css" aria-hidden="true" />
    </>
  );
}
