import { useEffect, useState, type ReactNode } from "react";
import { Artwork, artworkPalette, ArtworkSkeleton, imageArtwork, oklchCss, peekPalette, type ArtworkId, type Palette } from "@jatassi/kit";
import violetHourPoster from "../../../art/violet-hour.jpg";
import { artEntries, type ArtEntry } from "../../../art";
import "../../../art/specimen.css";
import "./artwork.css";
import type { KitSection } from "../section";

const num = (v: number, digits: number): string => v.toFixed(digits).replace(/^0(?=\.)/, "");
const lch = ({ l, c, h }: Palette["key"]): string => `${num(l, 2)} ${num(c, 3)} ${Math.round(h)}`;

function usePalette(id: ArtworkId): Palette | null {
  const [palette, setPalette] = useState<Palette | null>(() => peekPalette(id) ?? null);
  useEffect(() => {
    let live = true;
    artworkPalette(id).then(
      (p) => live && setPalette(p),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [id]);
  return palette?.source === id ? palette : null;
}

function Strip({ palette }: { palette: Palette | null }): ReactNode {
  if (!palette) return <span className="aw-strip" data-empty="" />;
  return (
    <span className="aw-strip">
      {palette.swatches.map((s, i) => (
        <span key={i} style={{ flexGrow: s.weight, background: oklchCss(s.color) }} />
      ))}
    </span>
  );
}

function KeyLine({ palette }: { palette: Palette | null }): ReactNode {
  if (!palette) return <span className="aw-key">Sampling</span>;
  if (palette.colourless)
    return (
      <span className="aw-key">
        <span className="aw-flag">Colourless</span>L {num(palette.meanL, 2)}
      </span>
    );
  return (
    <span className="aw-key">
      <span className="aw-dot" style={{ background: oklchCss(palette.key) }} />
      {lch(palette.key)}
    </span>
  );
}

function Card({ entry, selected, onSelect }: { entry: ArtEntry; selected: boolean; onSelect: () => void }): ReactNode {
  const palette = usePalette(entry.id);
  return (
    <figure className="aw-card">
      <button type="button" className="aw-pick" aria-pressed={selected} aria-label={`Show ${entry.title} large`} onClick={onSelect}>
        <Artwork id={entry.id} title={entry.title} />
      </button>
      <figcaption>
        <span className="aw-name">
          <b>{entry.title}</b>
          <span>{entry.year}</span>
        </span>
        <Strip palette={palette} />
        <KeyLine palette={palette} />
      </figcaption>
    </figure>
  );
}

function Detail({ entry }: { entry: Pick<ArtEntry, "id" | "title"> }): ReactNode {
  const palette = usePalette(entry.id);
  return (
    <div className="aw-pair">
      <figure className="aw-large">
        <Artwork id={entry.id} title={entry.title} />
        <figcaption>Poster · 2:3 · drawn at its size</figcaption>
      </figure>
      <div className="aw-wide">
        <figure>
          <Artwork id={entry.id} title={`${entry.title} backdrop`} kind="backdrop" />
          <figcaption>Backdrop · 16:9 · untitled</figcaption>
        </figure>
        <div className="aw-table" role="table" aria-label={`Palette sampled from ${entry.title}`}>
          <div className="aw-tr aw-th" role="row">
            <span role="columnheader">Swatch</span>
            <span role="columnheader">OKLCH</span>
            <span role="columnheader">Weight</span>
          </div>
          {palette
            ? palette.swatches.map((s, i) => (
                <div key={i} className="aw-tr" role="row">
                  <span role="rowheader">
                    <span className="aw-dot" style={{ background: oklchCss(s.color) }} />
                    {palette.colourless ? "Neutral" : i === 0 ? "1 · key" : String(i + 1)}
                  </span>
                  <span role="cell">{lch(s.color)}</span>
                  <span role="cell">{Math.round(s.weight * 100)}%</span>
                </div>
              ))
            : null}
          <div className="aw-tr aw-foot" role="row">
            <span role="rowheader">Mean L</span>
            <span role="cell">{palette ? num(palette.meanL, 2) : "–"}</span>
            <span role="cell">{palette?.colourless ? "Colourless" : ""}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const fromImage = { id: imageArtwork(violetHourPoster), title: "Violet Hour" };

const frames = [
  { label: "2:3", ratio: "2 / 3" },
  { label: "1:1", ratio: "1 / 1" },
  { label: "16:9", ratio: "16 / 9" },
  { label: "3:1", ratio: "3 / 1" },
] as const;

function ArtworkSection(): ReactNode {
  const [entry, setEntry] = useState(artEntries[0]!);
  return (
    <div className="aw">
      <div className="fd-block">
        <h3>Posters</h3>
        <p>Sixteen Works. Each palette is read from the backdrop's pixels, never from its recipe. Pick a poster to see it large.</p>
        <div className="aw-grid">
          {artEntries.map((e) => (
            <Card key={e.id} entry={e} selected={e === entry} onSelect={() => setEntry(e)} />
          ))}
        </div>
      </div>

      <div className="fd-block">
        <h3>Poster and backdrop</h3>
        <p>The backdrop is the same scene, wide and untitled. It is what the field blurs and what the sampler reads.</p>
        <Detail entry={entry} />
      </div>

      <div className="fd-block">
        <h3>From an image</h3>
        <p>A poster file from the app's own origin, cropped to each frame. The sampler reads its backdrop crop, so it tints the field like a painted scene.</p>
        <Detail entry={fromImage} />
      </div>

      <div className="fd-block">
        <h3>Any frame</h3>
        <p>A scene is painted for the frame it fills, at device pixels up to 2x. Tall frames keep the poster's centre, wide ones move the focal point right of the text.</p>
        <div className="aw-frames">
          {frames.map((f) => (
            <figure key={f.label}>
              <div className="aw-frame" style={{ aspectRatio: f.ratio }}>
                <Artwork id={entry.id} title={`${entry.title}, ${f.label}`} kind="backdrop" />
              </div>
              <figcaption>{f.label}</figcaption>
            </figure>
          ))}
        </div>
      </div>

      <div className="fd-block">
        <h3>States</h3>
        <p>Without art the poster is a title card set in type. A poster-shaped skeleton holds the place while it paints, and posters fill in reading order.</p>
        <div className="aw-states">
          <figure>
            <Artwork id={null} title="The Drowned Choir" />
            <figcaption>No art</figcaption>
          </figure>
          <figure>
            <ArtworkSkeleton />
            <figcaption>Painting</figcaption>
          </figure>
          <figure className="aw-states-wide">
            <ArtworkSkeleton kind="backdrop" />
            <figcaption>Backdrop painting</figcaption>
          </figure>
        </div>
      </div>
    </div>
  );
}

export const section: KitSection = {
  id: "artwork",
  title: "Artwork",
  description: "Procedural posters and backdrops, and the palettes read from them.",
  order: 15,
  Component: ArtworkSection,
};
