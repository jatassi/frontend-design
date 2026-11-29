import { useSyncExternalStore } from "react";
import { hrefFor } from "../harness/store";
import { workId, type WorkId } from "../world";

let open: WorkId = workId("Low Tide Country");
const listeners = new Set<() => void>();

const subscribe = (fn: () => void): (() => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const getOpenWork = (): WorkId => open;

export function openWork(id: WorkId): void {
  if (id === open) return;
  open = id;
  for (const fn of listeners) fn();
}

export function useOpenWork(): WorkId {
  return useSyncExternalStore(subscribe, getOpenWork, getOpenWork);
}

export const workHref = (): string => hrefFor({ screen: "work" });
