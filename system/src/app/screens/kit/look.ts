import { useMemo, useSyncExternalStore } from "react";
import { useEnv } from "../../../kit";
import { getStageConfig, subscribeStageConfig, type FieldLook } from "../../../kit/stage";

export function useLook(): FieldLook {
  const { colour, theme } = useSyncExternalStore(subscribeStageConfig, getStageConfig, getStageConfig);
  const { reduceMotion, device } = useEnv();
  return useMemo(() => ({ colour, theme, reduceMotion, phone: device === "phone", forceCss: false }), [colour, theme, reduceMotion, device]);
}
