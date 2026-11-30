const frame = (): Promise<void> => new Promise((r) => requestAnimationFrame(() => r()));

export async function markReadyWhenSettled(): Promise<void> {
  await document.fonts.ready;
  await frame();
  await frame();
  document.documentElement.dataset.kitReady = "";
}
