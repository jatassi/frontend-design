import { useEffect, useState } from "react";
import { artwork, peekArtwork } from "../../artwork/store";
import type { ArtKind, ArtworkId } from "../../artwork/types";

type Job = () => Promise<unknown>;

const jobs: Job[] = [];
let running = false;

const idle = (fn: () => void): void => {
  if ("requestIdleCallback" in window) window.requestIdleCallback(fn, { timeout: 400 });
  else setTimeout(fn, 32);
};

function next(): void {
  const job = jobs.shift();
  if (!job) {
    running = false;
    return;
  }
  idle(() => {
    job().then(next, next);
  });
}

function enqueue(job: Job): () => void {
  jobs.push(job);
  if (!running) {
    running = true;
    next();
  }
  return () => {
    const i = jobs.indexOf(job);
    if (i >= 0) jobs.splice(i, 1);
  };
}

export function usePaintTurn(id: ArtworkId | null, kind: ArtKind): boolean {
  const [ready, setReady] = useState(() => id === null || peekArtwork(id, kind) !== undefined);
  useEffect(() => {
    if (ready || id === null) return;
    let live = true;
    const cancel = enqueue(() =>
      artwork(id, kind).then(
        () => live && setReady(true),
        () => live && setReady(true),
      ),
    );
    return () => {
      live = false;
      cancel();
    };
  }, [id, kind, ready]);
  return ready;
}
