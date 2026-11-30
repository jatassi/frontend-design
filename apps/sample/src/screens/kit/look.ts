import { useMemo, useSyncExternalStore } from "react";
import { useEnv } from "@jatassi/kit";
import { getStageConfig, subscribeStageConfig, type FieldLook } from "@jatassi/kit/stage";

export function useLook(): FieldLook {
  const { theme } = useSyncExternalStore(subscribeStageConfig, getStageConfig, getStageConfig);
  const { reduceMotion } = useEnv();
  return useMemo(() => ({ theme, reduceMotion, forceCss: false }), [theme, reduceMotion]);
}
