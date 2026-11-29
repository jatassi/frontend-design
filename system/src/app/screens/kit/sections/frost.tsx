import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { artwork, Artwork, artworkId, artworkPalette, Tray, TrayRow, type Palette } from "../../../../kit";
import { artFor, createField, frostSpec, tintShare } from "../../../../kit/stage";
import { useLook } from "../look";
import type { KitSection } from "../section";
import "./frost.css";

const posters = [
  { id: artworkId("north-of-ember"), title: "North of Ember" },
  { id: artworkId("little-apogee"), title: "Little Apogee" },
  { id: artworkId("low-tide-country"), title: "Low Tide Country" },
  { id: artworkId("glasswater"), title: "Glasswater" },
  { id: artworkId("the-long-orbit"), title: "The Long Orbit" },
  { id: artworkId("winter-relay"), title: "Winter Relay" },
];

const lines = ["The Long Orbit · Season 2", "Imported in WEBDL-1080p", "Downloading 41% · 8.4 MB/s", "Waiting for seedbox"];

const percent = (v: number): string => `${Math.round(v * 100)}%`;

function FrostPane(): ReactNode {
  return (
    <figure className="fs-pane">
      <div className="fs-view">
        <div className="fs-busy" aria-hidden="true">
          <div className="fs-posters">
            {posters.map((p) => (
              <Artwork key={p.id} id={p.id} title={p.title} className="fs-poster" />
            ))}
          </div>
          {lines.map((l) => (
            <span key={l} className="fs-line">
              {l}
            </span>
          ))}
        </div>
        <div className="fs-float" data-role="float">
          <span className="fs-item">
            <b>Search again</b>
            <span>S</span>
          </span>
          <span className="fs-item">
            <b>Blocklist Release</b>
            <span>B</span>
          </span>
          <span className="fs-item">
            <b>Open folder</b>
            <span>O</span>
          </span>
        </div>
      </div>
      <figcaption>
        <b>Frost</b>
        <span>
          {percent(frostSpec.alpha)} overlay · blur {frostSpec.blur} · saturate {frostSpec.saturate}
        </span>
      </figcaption>
    </figure>
  );
}

interface Backdrop {
  bitmap: ImageBitmap;
  palette: Palette;
}

const tintArt = artworkId("north-of-ember");

function useBackdrop(): Backdrop | null {
  const [backdrop, setBackdrop] = useState<Backdrop | null>(null);
  useEffect(() => {
    let live = true;
    Promise.all([artwork(tintArt, "backdrop"), artworkPalette(tintArt)]).then(([bitmap, palette]) => live && setBackdrop({ bitmap, palette }), () => {});
    return () => {
      live = false;
    };
  }, []);
  return backdrop;
}

function useNear(ref: RefObject<HTMLElement | null>): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setNear(entry?.isIntersecting ?? false), { rootMargin: "200px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return near;
}

function TintPane({ backdrop }: { backdrop: Backdrop | null }): ReactNode {
  const box = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const near = useNear(box);
  const look = useLook();
  const lookRef = useRef(look);
  lookRef.current = look;
  const [field] = useState(() => createField("css"));

  useEffect(() => {
    if (!near) return;
    field.configure(lookRef.current);
    return field.attach(null, host.current);
  }, [field, near]);

  useEffect(() => field.configure(look), [field, look]);
  useEffect(() => {
    if (backdrop) field.show(backdrop.palette, artFor(backdrop.bitmap));
  }, [field, backdrop]);

  return (
    <figure className="fs-pane">
      <div ref={box} className="fs-view fs-ground">
        <div ref={host} className="fs-field" />
        <div className="fs-panel" data-role="panel">
          <b className="fs-title">North of Ember</b>
          <Tray title="Season 1" count="8 of 8">
            <TrayRow>
              <span className="fs-row">
                <b>The Ash Road</b>
                <span>Imported in WEBDL-1080p</span>
              </span>
            </TrayRow>
            <TrayRow>
              <span className="fs-row">
                <b>Cinder Wake</b>
                <span>Imported in WEBDL-1080p</span>
              </span>
            </TrayRow>
          </Tray>
        </div>
      </div>
      <figcaption>
        <b>Tint</b>
        <span>{percent(tintShare)} of the field shows through the panel</span>
      </figcaption>
    </figure>
  );
}

function FrostSpecimens(): ReactNode {
  const backdrop = useBackdrop();
  return (
    <div className="fs-panes">
      <FrostPane />
      <TintPane backdrop={backdrop} />
    </div>
  );
}

export const section: KitSection = {
  id: "frost",
  title: "Frost and tint",
  description: "Floats blur what passes under them, and the page lets a trace of the field through.",
  order: 5,
  Component: FrostSpecimens,
};
