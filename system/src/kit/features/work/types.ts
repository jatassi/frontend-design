import type { ArtworkId } from "../../artwork/types";

export type CellStatus = "failed" | "missing" | "downloading" | "importing" | "converting" | "upgradable" | "unreleased" | "met";

export interface StripCell {
  key: string;
  code: string;
  title?: string;
  status: CellStatus;
  word: string;
  progress?: number;
  monitored: boolean;
}

export type StripGroup = readonly StripCell[];

export type ChipTone = "bad" | "run" | "info" | "ok";

export interface WorkChip {
  label: string;
  tone?: ChipTone;
}

export interface PosterView {
  id: string;
  title: string;
  year: number;
  art: ArtworkId | null;
  status: CellStatus;
  count: string;
  strip: readonly StripGroup[];
}

export interface HeroView {
  title: string;
  facts: string;
  overview: string;
  art: ArtworkId | null;
  failed: boolean;
  chips: readonly WorkChip[];
}

export interface EpisodeRow {
  key: string;
  code: string;
  title: string;
  airs: string;
  status: CellStatus;
  word: string;
  progress?: number;
  monitored: boolean;
}

export interface SeasonView {
  number: number;
  label: string;
  count: string;
  tally: string;
  monitored: boolean;
  cells: StripGroup;
  rows: readonly EpisodeRow[];
}
