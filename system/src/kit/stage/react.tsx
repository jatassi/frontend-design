import { useEffect, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { getStageConfig, subscribeStageConfig } from "./config";
import { getEnv, subscribeEnv } from "./env";
import { resolveMaterial } from "./materials";
import type { Env, LightSpec, Material, StageMode, SurfaceSpec } from "./model";

export { configureStage } from "./config";

export function useEnv(): Env {
  return useSyncExternalStore(subscribeEnv, getEnv, getEnv);
}

export function useStageMode(): StageMode {
  return useEnv().mode;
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
  useEffect(() => writeRootFlags(env), [env]);
  return <canvas className="kit-stage" aria-hidden="true" />;
}

export function useSurface(_ref: RefObject<HTMLElement | null>, spec: SurfaceSpec): Material {
  const env = useEnv();
  const { glass } = useSyncExternalStore(subscribeStageConfig, getStageConfig, getStageConfig);
  return resolveMaterial(spec, glass, env);
}

export function useLight(_ref: RefObject<HTMLElement | null>, _spec: LightSpec, _active: boolean): void {}

export type LightProps = LightSpec & { active: boolean; className?: string; children: ReactNode };

export function Light({ kind, active, className, children }: LightProps): ReactNode {
  return (
    <div data-slot="light" data-light={kind} data-active={active || undefined} className={className}>
      {children}
    </div>
  );
}
