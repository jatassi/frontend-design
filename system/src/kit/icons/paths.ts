const dot = (x: number, y: number): string => `M${x - 0.6} ${y}a.6.6 0 1 0 1.2 0a.6.6 0 1 0-1.2 0`;
const circle = (x: number, y: number, r: number): string => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0-${2 * r} 0`;
const rect = (x: number, y: number, w: number, h: number, r: number): string =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1-${r} ${r}h-${w - 2 * r}a${r} ${r} 0 0 1-${r}-${r}v-${h - 2 * r}a${r} ${r} 0 0 1 ${r}-${r}Z`;

export const iconPaths = {
  home: "M2.5 7.4 8 2.8l5.5 4.6V13a.5.5 0 0 1-.5.5H10V10H6v3.5H3a.5.5 0 0 1-.5-.5Z",
  library: `${rect(2.5, 2.5, 4.5, 8, 1)}${rect(9, 2.5, 4.5, 8, 1)}M2.5 13.5h11`,
  work: `${rect(3.5, 2, 9, 12, 1.2)}M3.5 10.5h9`,
  nodes: `${rect(2.5, 2.5, 11, 4.5, 1.2)}${rect(2.5, 9, 11, 4.5, 1.2)}${dot(5, 4.75)}${dot(5, 11.25)}`,
  kit: `${rect(2.5, 2.5, 4.5, 4.5, 1)}${rect(9, 2.5, 4.5, 4.5, 1)}${rect(2.5, 9, 4.5, 4.5, 1)}${rect(9, 9, 4.5, 4.5, 1)}`,
  activity: "M2 8h2.5l1.75-4.5 3.5 9L11.5 8H14",
  sidebar: `${rect(2.5, 3, 11, 10, 2)}M6.5 3v10`,

  search: `${circle(7, 7, 4.2)}M10.2 10.2l3.3 3.3`,
  more: `${dot(3.5, 8)}${dot(8, 8)}${dot(12.5, 8)}`,
  plus: "M8 3.5v9M3.5 8h9",
  close: "M4.5 4.5l7 7M11.5 4.5l-7 7",
  check: "M3.5 8.5l3 3 6-7",
  "chevron-down": "M4.5 6.5 8 10l3.5-3.5",
  "chevron-up": "M4.5 9.5 8 6l3.5 3.5",
  "chevron-left": "M10 4 6 8l4 4",
  "chevron-right": "M6 4l4 4-4 4",
  "chevron-updown": "M5.5 6 8 3.5 10.5 6M5.5 10 8 12.5 10.5 10",
  "arrow-right": "M3 8h10M9 4l4 4-4 4",
  external: "M6.5 3.5h-3v9h9v-3M9 3h4v4M13 3 7.5 8.5",
  retry: "M13.5 8a5.5 5.5 0 1 1-1.6-3.9M12.2 1.8v2.6H9.6",
  play: "M5 3.5v9l7.5-4.5Z",
  pause: "M5.5 3.5v9M10.5 3.5v9",
  copy: `${rect(5.5, 5.5, 8, 8, 1.2)}M3.5 10.5h-.5a.5.5 0 0 1-.5-.5V3a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 .5.5v.5`,
  download: "M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10",
  trash: "M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 9h5.8l.6-9",
  filter: "M2.5 4h11M4.5 8h7M6.5 12h3",
  sort: "M5 3v10M2.5 10.5 5 13l2.5-2.5M11 13V3M8.5 5.5 11 3l2.5 2.5",
  sliders: `M2.5 5h6M11.5 5h2M2.5 11h2M7.5 11h6${circle(10, 5, 1.5)}${circle(6, 11, 1.5)}`,
  swap: "M3 5.5h9.5M10 3l2.5 2.5L10 8M13 10.5H3.5M6 8l-2.5 2.5L6 13",
  link: "M7 9a2.5 2.5 0 0 0 3.5 0l2-2a2.5 2.5 0 0 0-3.5-3.5l-.6.6M9 7a2.5 2.5 0 0 0-3.5 0l-2 2A2.5 2.5 0 0 0 7 12.5l.6-.6",
  lock: `${rect(3.5, 7, 9, 6.5, 1.2)}M5.5 7V5.5a2.5 2.5 0 0 1 5 0V7`,
  unlock: `${rect(3.5, 7, 9, 6.5, 1.2)}M5.5 7V5.5a2.5 2.5 0 0 1 4.8-1`,
  shield: "M8 2.2 3.2 4v3.6c0 3 2 5 4.8 6.2 2.8-1.2 4.8-3.2 4.8-6.2V4Z",
  globe: `${circle(8, 8, 5.5)}M2.5 8h11M8 2.5c1.6 1.6 2.2 3.5 2.2 5.5S9.6 11.9 8 13.5C6.4 11.9 5.8 10 5.8 8S6.4 4.1 8 2.5Z`,
  signal: "M2.5 6.5a8 8 0 0 1 11 0M4.5 8.8a5 5 0 0 1 7 0M6.5 11a2 2 0 0 1 3 0",
  drive: `M2.5 9.5 4 3.5h8l1.5 6v3a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1ZM2.5 9.5h11${dot(11, 11.5)}`,
  eye: `M1.8 8S4 3.8 8 3.8 14.2 8 14.2 8 12 12.2 8 12.2 1.8 8 1.8 8Z${circle(8, 8, 1.8)}`,
  user: `${circle(8, 5.25, 2.75)}M3 13.5c.6-2.4 2.6-3.8 5-3.8s4.4 1.4 5 3.8`,
  sun: `${circle(8, 8, 2.5)}M8 1.8v1.4M8 12.8v1.4M1.8 8h1.4M12.8 8h1.4M3.6 3.6l1 1M11.4 11.4l1 1M3.6 12.4l1-1M11.4 4.6l1-1`,
  moon: "M13 9.6A5.5 5.5 0 1 1 6.4 3a4.5 4.5 0 0 0 6.6 6.6Z",

  info: `${circle(8, 8, 5.5)}M8 7.4v3.4${dot(8, 5.2)}`,
  alert: `M8 2.8 13.8 13H2.2ZM8 6.6v2.9${dot(8, 11.2)}`,
  clock: `${circle(8, 8, 5.5)}M8 5v3l2 1.5`,
  exclamation: `M8 3.5v6${dot(8, 12.2)}`,
  "info-letter": `M8 7v5.5${dot(8, 4.2)}`,
  pending: `${circle(8, 8, 5.5)}${dot(5.5, 8)}${dot(8, 8)}${dot(10.5, 8)}`,
  blocked: `${circle(8, 8, 5.5)}M4.1 11.9l7.8-7.8`,
} as const satisfies Record<string, string>;

export type IconName = keyof typeof iconPaths;
export const iconNames = Object.keys(iconPaths) as IconName[];
