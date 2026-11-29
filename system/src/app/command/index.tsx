import { useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { variants } from "../../kit";
import { CommandPalette, type PaletteOrigin } from "../../kit/features/command";
import { replay } from "../harness/clock";
import { setHarness, useHarness } from "../harness/store";
import { openWork } from "../map/open";
import { useWorld, type Work } from "../world";
import { paletteGroups, type Cmd } from "./groups";

interface OpenState {
  open: boolean;
  origin: PaletteOrigin | null;
}

let state: OpenState = { open: false, origin: null };
const listeners = new Set<() => void>();

function commit(next: OpenState): void {
  state = next;
  for (const fn of listeners) fn();
}

const subscribe = (fn: () => void): (() => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const getState = (): OpenState => state;

function triggerOrigin(): PaletteOrigin | null {
  for (const el of document.querySelectorAll<HTMLElement>("[data-command-trigger]")) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  return null;
}

export function openCommand(): void {
  if (!state.open) commit({ open: true, origin: triggerOrigin() });
}

const closeCommand = (): void => {
  if (state.open) commit({ ...state, open: false });
};

function typing(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

function onKey(e: KeyboardEvent): void {
  if (e.defaultPrevented || e.altKey || e.shiftKey) return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (state.open) closeCommand();
    else openCommand();
  } else if (e.key === "/" && !e.metaKey && !e.ctrlKey && !state.open && !typing(e.target)) {
    e.preventDefault();
    openCommand();
  }
}

function run(cmd: Cmd): void {
  switch (cmd.kind) {
    case "screen":
      return setHarness({ screen: cmd.screen });
    case "work":
      openWork(cmd.work);
      return setHarness({ screen: "work" });
    case "variant": {
      const v = variants.find((x) => x.id === cmd.variant);
      if (v) setHarness({ colour: v.colour, glass: v.glass });
      return;
    }
    case "theme":
      return setHarness({ theme: cmd.theme });
    case "replay":
      return replay();
  }
}

const pickWorks = (w: { works: readonly Work[] }): readonly Work[] => w.works;

export function Command(): ReactNode {
  const { open, origin } = useSyncExternalStore(subscribe, getState, getState);
  const { screen, colour, glass, theme } = useHarness();
  const works = useWorld(pickWorks);
  const palette = useMemo(() => paletteGroups({ works, screen, colour, glass, theme }), [works, screen, colour, glass, theme]);

  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <CommandPalette
      open={open}
      onOpenChange={(next) => (next ? openCommand() : closeCommand())}
      groups={palette.groups}
      suggestions={palette.suggestions}
      origin={origin}
      onRun={(id) => {
        const cmd = palette.commands.get(id);
        if (cmd) run(cmd);
      }}
    />
  );
}
