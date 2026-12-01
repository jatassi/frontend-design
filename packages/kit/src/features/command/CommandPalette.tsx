import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandList,
} from "@ui-sdk/react/command";
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle } from "@ui-sdk/react/dialog";
import { memo, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Artwork } from "../../artwork/Artwork";
import { Icon } from "../../icons";
import { pageBody } from "../../primitives/body";
import { Kbd } from "../../primitives/chip";
import { StatusMark } from "../../primitives/status-mark";
import { ms, reducedMotion } from "../../motion/timing";
import { useEnv } from "../../stage/react";
import { firstItem, searchPalette } from "./search";
import type { PaletteCopy, PaletteGroup, PaletteItem, PaletteOrigin } from "./types";

export interface CommandPaletteProps {
  copy: PaletteCopy;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: readonly PaletteGroup[];
  suggestions?: readonly PaletteGroup[] | undefined;
  onRun: (id: string) => void;
  origin?: PaletteOrigin | null | undefined;
  query?: string | undefined;
  onQueryChange?: ((query: string) => void) | undefined;
}

const holds = (groups: readonly PaletteGroup[], id: string | null): boolean => id !== null && groups.some((g) => g.items.some((i) => i.id === id));

export function CommandPalette({ open, onOpenChange, ...rest }: CommandPaletteProps): ReactNode {
  const [session, setSession] = useState({ open, n: 0 });
  if (session.open !== open) setSession({ open, n: open ? session.n + 1 : session.n });
  return (
    <Dialog open={open} onOpenChange={onOpenChange} container={pageBody()}>
      <DialogBackdrop className="kc-backdrop" />
      <Surface key={session.n} close={() => onOpenChange(false)} {...rest} />
    </Dialog>
  );
}

interface SurfaceProps extends Omit<CommandPaletteProps, "open" | "onOpenChange"> {
  close: () => void;
}

function Surface({ copy, groups, suggestions, onRun, origin, query: asked, onQueryChange, close }: SurfaceProps): ReactNode {
  const phone = useEnv().device === "phone";
  const ref = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState("");
  const query = asked ?? own;
  const local = onQueryChange === undefined;
  const results = useMemo(() => (local ? searchPalette(groups, suggestions ?? groups, query) : groups), [local, groups, suggestions, query]);
  const first = firstItem(results)?.id ?? null;
  const [pin, setPin] = useState<{ query: string; id: string | null }>({ query, id: first });
  if (pin.query !== query || (pin.id !== first && !holds(results, pin.id))) setPin({ query, id: first });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!origin || phone) {
      el.style.removeProperty("--kc-origin");
      return;
    }
    el.style.setProperty("--kc-origin", `${Math.round(origin.x - el.offsetLeft)}px ${Math.round(origin.y - el.offsetTop)}px`);
  }, [ref, origin, phone]);

  useLayoutEffect(() => {
    const el = ref.current;
    const box = list.current;
    if (!el || !box || phone) return;
    const size = (): void => {
      const bottom = Math.max(0, ...[...box.children].map((child) => (child instanceof HTMLElement ? child.offsetTop + child.offsetHeight : 0)));
      const content = bottom > 0 ? bottom + Number.parseFloat(getComputedStyle(box).paddingBottom) : 0;
      const height = `${box.offsetTop + content}px`;
      if (el.style.getPropertyValue("--kc-h") === height) return;
      const before = el.offsetHeight;
      el.style.setProperty("--kc-h", height);
      if (el.dataset.sized === undefined) {
        void el.offsetHeight;
        el.dataset.sized = "";
        return;
      }
      if (reducedMotion() && el.offsetHeight !== before) box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms.label, easing: "ease" });
    };
    size();
    const rendered = new MutationObserver(size);
    rendered.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
    return () => rendered.disconnect();
  }, [ref, phone]);

  const changeQuery = (next: string): void => {
    setOwn(next);
    onQueryChange?.(next);
  };

  const escape = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopPropagation();
    close();
  };

  return (
    <DialogContent ref={ref} className="kc" data-device={phone ? "phone" : "desktop"} initialFocus={() => input.current} data-role={phone ? "sheet" : "float"}>
      <DialogTitle className="kc-sr">{copy.title}</DialogTitle>
      <Command
        className="kc-command"
        filter={false}
        loop
        query={query}
        onQueryChange={changeQuery}
        value={pin.id}
        onValueChange={(id) => setPin({ query, id })}
        onAction={(id) => {
          close();
          onRun(id);
        }}
      >
        <div className="kc-field">
          <Icon name="search" size={14} />
          <CommandInput ref={input} className="kc-input" aria-label={copy.search} placeholder={copy.placeholder} autoComplete="off" spellCheck={false} onKeyDown={escape} />
          {phone ? (
            <DialogClose className="kc-cancel">{copy.cancel}</DialogClose>
          ) : (
            <span className="kc-esc" aria-hidden="true">
              <Kbd>{copy.escape}</Kbd>
            </span>
          )}
        </div>
        <CommandEmpty className="kc-empty">{copy.empty(query.trim())}</CommandEmpty>
        <CommandList ref={list} className="kc-list">
          {results.map((group) => (
            <CommandGroup key={group.id} className="kc-group">
              <CommandGroupLabel className="kc-group-label">{group.label}</CommandGroupLabel>
              {group.items.map((item) => (
                <Row key={item.id} item={item} current={copy.current} />
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </Command>
    </DialogContent>
  );
}

const Row = memo(function Row({ item, current }: { item: PaletteItem; current: string }): ReactNode {
  const { lead, state, keys } = item;
  return (
    <CommandItem value={item.id} label={item.label} className="kc-item" data-lead={lead?.kind}>
      {lead?.kind === "poster" ? (
        <CommandItemIcon className="kc-poster">
          <Artwork id={lead.art} title={item.label} kind="poster" />
        </CommandItemIcon>
      ) : lead ? (
        <CommandItemIcon className="kc-icon">
          <Icon name={lead.icon} size={14} />
        </CommandItemIcon>
      ) : null}
      <span className="kc-text">
        <span className="kc-label">{item.label}</span>
        {item.detail ? <span className="kc-detail">{item.detail}</span> : null}
      </span>
      {state ? (
        <span className="kc-state">
          {state.status ? <StatusMark status={state.status} shape="dot" /> : null}
          {state.word}
        </span>
      ) : null}
      {item.current ? (
        <span className="kc-current" aria-label={current}>
          <Icon name="check" size={14} />
        </span>
      ) : null}
      {keys && keys.length > 0 ? (
        <span className="kc-keys" aria-hidden="true">
          {keys.map((k) => (
            <Kbd key={k}>{k}</Kbd>
          ))}
        </span>
      ) : null}
    </CommandItem>
  );
});
