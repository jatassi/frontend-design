const storyStart = 21 * 3600 + 30 * 60 + 30;
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const longMonths = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const today = Date.UTC(2026, 10, 29);

export const plural = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;

export function bytes(n: number): string {
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)} GB`;
  if (n >= 1e6) return n >= 1e8 ? `${Math.round(n / 1e6)} MB` : `${(n / 1e6).toFixed(1)} MB`;
  return `${Math.round(n / 1e3)} KB`;
}

export const rate = (perSecond: number): string => `${bytes(perSecond)}/s`;

export function left(s: number): string {
  const r = Math.max(1, Math.ceil(s));
  return r < 60 ? `${r} s left` : `${Math.ceil(r / 60)} min left`;
}

export function ago(s: number): string {
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return plural(Math.floor(s / 86400), "day") + " ago";
}

export function seenAgo(s: number): string {
  const r = Math.max(1, Math.floor(s));
  return r < 60 ? plural(r, "second") + " ago" : plural(Math.floor(r / 60), "minute") + " ago";
}

export function clock(t: number): string {
  const of = (((storyStart + Math.floor(t)) % 86400) + 86400) % 86400;
  const h = Math.floor(of / 3600);
  const m = Math.floor((of % 3600) / 60);
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export function day(t: number): string {
  const offset = Math.floor((storyStart + t) / 86400);
  if (offset === 0) return "Today";
  if (offset === -1) return "Yesterday";
  const d = new Date(today + offset * 86400000);
  return `${weekdays[d.getUTCDay()]} ${d.getUTCDate()} ${longMonths[d.getUTCMonth()]}`;
}

export function date(y: number, m: number, d: number): string {
  const at = new Date(Date.UTC(y, m - 1, d));
  return `${at.getUTCDate()} ${months[at.getUTCMonth()]} ${at.getUTCFullYear()}`;
}

export const percent = (p: number): string => `${Math.floor(p * 100)}%`;

export const countdown = (s: number): string => {
  const r = Math.max(0, Math.floor(s));
  return `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")}`;
};
