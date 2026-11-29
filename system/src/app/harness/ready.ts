const gates: Promise<unknown>[] = [];

export function holdReady(gate: Promise<unknown>): void {
  gates.push(gate);
}

const frame = (): Promise<void> => new Promise((r) => requestAnimationFrame(() => r()));

export async function markReadyWhenSettled(): Promise<void> {
  await Promise.allSettled([document.fonts.ready, ...gates]);
  await frame();
  await frame();
  document.documentElement.dataset.kitReady = "";
}
