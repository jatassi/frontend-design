import {
  Autocomplete as Base,
  AutocompleteContent,
  AutocompleteGroup as BaseGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteItemIcon,
  AutocompleteList,
} from "@ui-sdk/react/autocomplete";
import { useId, useRef, useState, type ReactNode, type RefObject } from "react";
import { Artwork } from "../artwork/Artwork";
import type { ArtworkId } from "../artwork/types";
import { Icon } from "../icons";
import { useEnv } from "../stage/react";
import { pageBody } from "./body";
import "./room";

export interface AutocompleteRow {
  key: string;
  title: string;
  meta: string;
  tag: string;
  art: ArtworkId | null;
}

export interface AutocompleteGroup {
  key: string;
  label: string;
  rows: readonly AutocompleteRow[];
  note?: ReactNode;
}

export interface AutocompleteProps {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  groups: readonly AutocompleteGroup[];
  onPick: (row: AutocompleteRow) => void;
  onSubmit: () => void;
  fills: "float" | "page";
  placeholder?: string | undefined;
}

const valueOf = (group: AutocompleteGroup, row: AutocompleteRow): string => `${group.key}/${row.key}`;

/** The screen's width beside the field, so suggestions placed under it fill the page below. */
const screenBeside = (field: RefObject<HTMLElement | null>) => ({
  getBoundingClientRect: (): DOMRect => {
    const box = (field.current as HTMLElement).getBoundingClientRect();
    return new DOMRect(0, box.top, document.documentElement.clientWidth, box.height);
  },
});

function Note({ id, children }: { id: string; children: ReactNode }): ReactNode {
  return (
    <div id={id} className="k-ac-note">
      {children}
    </div>
  );
}

export function Autocomplete({ label, value, onValueChange, groups, onPick, onSubmit, fills, placeholder }: AutocompleteProps): ReactNode {
  const phone = useEnv().device === "phone";
  const field = useRef<HTMLDivElement>(null);
  const [beside] = useState(() => screenBeside(field));
  const [wanted, setWanted] = useState(false);
  const id = useId();
  const page = fills === "page" && phone;
  const noted = groups.filter((g) => g.note !== undefined).map((g) => `${id}-${g.key}`);
  const shown = groups.some((g) => g.rows.length > 0 || g.note !== undefined);
  const rows = new Map(groups.flatMap((g) => g.rows.map((row) => [valueOf(g, row), row] as const)));
  return (
    <Base
      value={value}
      onValueChange={(next, details) => {
        if (details.reason !== "item-press") return onValueChange(next);
        details.cancel();
        const row = details.item && rows.get(details.item.value);
        if (row) onPick(row);
      }}
      open={wanted && shown}
      onOpenChange={setWanted}
      onSubmit={onSubmit}
      filter={false}
      container={pageBody()}
    >
      <div ref={field} className="k-input-group k-ac-field" data-icon="">
        <Icon name="search" size={14} className="k-input-icon" />
        <AutocompleteInput
          className="k-input"
          aria-label={label}
          aria-describedby={noted.length > 0 ? noted.join(" ") : undefined}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
        />
      </div>
      <AutocompleteContent
        className="k-float k-list k-ac-list"
        data-role="float"
        data-fills={page ? "page" : "float"}
        {...(page ? { anchor: beside, sideOffset: 0, collisionPadding: 0 } : { sideOffset: 6 })}
      >
        <AutocompleteList>
          {groups.map((g) => {
            const note = g.note === undefined ? null : <Note id={`${id}-${g.key}`}>{g.note}</Note>;
            if (g.rows.length === 0)
              return note === null ? null : (
                <div key={g.key} className="k-ac-group">
                  <div className="k-group-label" aria-hidden="true">
                    {g.label}
                  </div>
                  {note}
                </div>
              );
            return (
              <BaseGroup key={g.key} className="k-ac-group">
                <AutocompleteGroupLabel className="k-group-label">{g.label}</AutocompleteGroupLabel>
                {g.rows.map((row) => (
                  <AutocompleteItem key={row.key} value={valueOf(g, row)} label={row.title} className="k-item k-ac-item">
                    <AutocompleteItemIcon className="k-ac-art">
                      <Artwork id={row.art} title={row.title} kind="poster" />
                    </AutocompleteItemIcon>
                    <span className="k-ac-text">
                      <span className="k-ac-title">{row.title}</span>
                      <span className="k-ac-meta">{row.meta}</span>
                    </span>
                    <span className="k-ac-tag">{row.tag}</span>
                  </AutocompleteItem>
                ))}
                {note}
              </BaseGroup>
            );
          })}
        </AutocompleteList>
      </AutocompleteContent>
    </Base>
  );
}
