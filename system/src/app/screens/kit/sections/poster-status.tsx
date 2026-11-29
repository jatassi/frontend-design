import { useEffect, useState, type ReactNode } from "react";
import { Button, Poster, posterStatuses, type PosterStatus } from "../../../../kit";
import { posterView } from "../../../map/work";
import { worldAt } from "../../../world";
import type { KitSection } from "../section";
import "./poster-status.css";

const cast: readonly { id: string; t: number }[] = [
  { id: "fieldnotes", t: 42 },
  { id: "sodium-nights", t: 42 },
  { id: "paper-lanterns", t: 42 },
  { id: "low-tide-country", t: 0 },
  { id: "the-long-orbit", t: 0 },
  { id: "north-of-ember", t: 42 },
];

const notes: Record<PosterStatus, { title: string; note: string }> = {
  line: { title: "Line", note: "One muted line, only when there is something to say. A dot only for failed and moving work." },
  mark: { title: "Mark", note: "Only the title below. A frost capsule on the art for anything not complete; it reads out on hover or focus." },
  edge: { title: "Edge", note: "A line along the art's bottom edge: ink for met, run colour for moving, red for failed. The words wait for hover or focus." },
  fade: { title: "Fade", note: "The art is lit by what is on disk, and lights up as a download lands. One line for the words." },
};

const storyEnd = 60;

function useStory(playing: boolean): number {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setOffset((o) => (o >= storyEnd ? 0 : o + 1)), 160);
    return () => window.clearInterval(id);
  }, [playing]);
  return offset;
}

function Row({ status, offset }: { status: PosterStatus; offset: number }): ReactNode {
  return (
    <div className="pss-row">
      {cast.map(({ id, t }) => {
        const work = worldAt(t + offset, []).works.find((w) => w.id === id);
        if (!work) throw new Error(`The Kit expects ${id} in the world.`);
        return <Poster key={id} view={posterView(work)} href="#kit" status={status} />;
      })}
    </div>
  );
}

function PosterStatusSpecimen(): ReactNode {
  const [playing, setPlaying] = useState(false);
  const offset = useStory(playing);
  return (
    <div className="fd">
      <div className="pss-bar">
        <p>Complete, partly met, missing, a pack downloading, a pack importing, one failed episode.</p>
        <Button size="sm" variant="ghost" icon={playing ? "pause" : "play"} onClick={() => setPlaying((p) => !p)}>
          {playing ? `Story ${offset} s` : "Play the story"}
        </Button>
      </div>
      {posterStatuses.map((s) => (
        <div key={s} className="fd-block">
          <h3>{notes[s].title}</h3>
          <p>{notes[s].note}</p>
          <Row status={s} offset={offset} />
        </div>
      ))}
    </div>
  );
}

export const section: KitSection = {
  id: "poster-status",
  title: "Poster status",
  description: "Four ways to say what a Work needs, and nothing when it needs nothing. The Posters dial in the picker picks one for the Library.",
  order: 45,
  Component: PosterStatusSpecimen,
};
