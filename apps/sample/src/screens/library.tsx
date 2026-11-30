import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Segmented, useAmbient, useEnv, useFlipList, type ArtworkId } from "@jatassi/kit";
import { Poster } from "@jatassi/kit/features";
import { artEntries } from "../art";
import { openWork, workHref } from "../map/open";
import { inFilter, posterView, type LibraryFilter } from "../map/work";
import { Page } from "../shell";
import { format, useWorks } from "../world";
import "./library.css";

export function markEdge(art: ArtworkId | null): "top" | "bottom" {
  const place = artEntries.find((e) => e.id === art)?.recipe.type.place ?? "top";
  return place === "top" ? "bottom" : "top";
}

const dwellMs = 90;
const returnMs = 450;

function nearestMiddle(grid: HTMLElement): string | null {
  const middle = window.innerHeight / 2;
  let best: string | null = null;
  let gap = Infinity;
  for (const cell of grid.querySelectorAll<HTMLElement>("[data-flip-key]")) {
    const r = cell.getBoundingClientRect();
    const d = Math.hypot(r.top + r.height / 2 - middle, r.left + r.width / 2 - window.innerWidth / 2);
    if (d < gap) {
      gap = d;
      best = cell.dataset.flipKey ?? null;
    }
  }
  return best;
}

function useHotCell(grid: RefObject<HTMLElement | null>, phone: boolean): string | null {
  const [hot, setHot] = useState<string | null>(null);
  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    let timer = 0;
    const want = (key: string | null, ms: number): void => {
      clearTimeout(timer);
      timer = window.setTimeout(() => setHot(key), ms);
    };
    if (phone) {
      let frame = 0;
      const pick = (): void => {
        frame = 0;
        want(nearestMiddle(el), dwellMs);
      };
      const onScroll = (): void => {
        if (!frame) frame = requestAnimationFrame(pick);
      };
      setHot(nearestMiddle(el));
      document.addEventListener("scroll", onScroll, { capture: true, passive: true });
      return () => {
        clearTimeout(timer);
        cancelAnimationFrame(frame);
        document.removeEventListener("scroll", onScroll, { capture: true });
      };
    }
    const over = (e: PointerEvent): void => {
      if (e.pointerType !== "mouse") return;
      const cell = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-flip-key]") : null;
      if (cell) want(cell.dataset.flipKey ?? null, dwellMs);
      else want(null, returnMs);
    };
    const leave = (): void => want(null, returnMs);
    el.addEventListener("pointerover", over);
    el.addEventListener("pointerleave", leave);
    return () => {
      clearTimeout(timer);
      el.removeEventListener("pointerover", over);
      el.removeEventListener("pointerleave", leave);
    };
  }, [grid, phone]);
  return hot;
}

export function Library(): ReactNode {
  const works = useWorks();
  const [filter, setFilter] = useState<LibraryFilter>("all");
  const grid = useRef<HTMLDivElement>(null);
  const { device } = useEnv();
  useFlipList(grid);
  const hot = useHotCell(grid, device === "phone");
  const lit = works.find((w) => w.id === hot);
  useAmbient(lit?.art ? { kind: "artwork", id: lit.art, failed: lit.state === "failed" } : { kind: "neutral" });

  const wanted = works.filter((w) => inFilter(w, "wanted")).length;
  const failed = works.filter((w) => w.state === "failed").length;
  const status = [format.plural(works.length, "Work"), `${wanted} wanted`, failed > 0 ? `${failed} failed` : null].filter(Boolean).join(" · ");
  const shown = works.filter((w) => inFilter(w, filter));

  return (
    <Page
      title="Library"
      status={status}
      actions={
        <Segmented
          size="sm"
          value={filter}
          onValueChange={setFilter}
          aria-label="Show"
          options={[
            { value: "all", label: "All" },
            { value: "wanted", label: "Wanted" },
            { value: "met", label: "Met" },
          ]}
        />
      }
    >
      <div ref={grid} className="lib-grid">
        {shown.map((w) => (
          <div key={w.id} data-flip-key={w.id} className="lib-cell">
            <Poster view={posterView(w)} markEdge={markEdge(w.art)} href={workHref()} onOpen={() => openWork(w.id)} />
          </div>
        ))}
      </div>
    </Page>
  );
}
