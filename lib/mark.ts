// Stoic's mark: an arched niche between two columns, on a plinth, sheltering
// the sphere Atlas carries. Bone on lamp black; the sphere is the one part in
// verdigris.
//
// Two drawings: one on a 64 grid for anything 32 px and up, and one fitted to
// a 16 px grid so the favicon stays crisp (scaled down, the large drawing's
// arch and columns run together).

export interface MarkColours {
  readonly print: string;
  readonly accent: string;
}

export const colours = {
  ground: "#13110f",
  print: "#e6ddca",
  accent: "#78a08d",
  paper: "#f2ede2",
  ink: "#1b1813",
  accentOnPaper: "#3d6b58",
} as const;

/** The mark's shapes on a 64 grid, without the outer `<svg>`. */
export const markShapes = ({ print, accent }: MarkColours) =>
  `<rect x="7" y="24" width="7" height="31" fill="${print}"/>` +
  `<rect x="50" y="24" width="7" height="31" fill="${print}"/>` +
  `<path d="M19 55V31a13 13 0 0 1 26 0v24" fill="none" stroke="${print}" stroke-width="3.5"/>` +
  `<circle cx="32" cy="39" r="6" fill="${accent}"/>` +
  `<rect x="4" y="55" width="56" height="5" fill="${print}"/>`;

/** The mark fitted to whole pixels on a 16 grid, for the favicon. */
export const smallMarkShapes = ({ print, accent }: MarkColours) =>
  `<rect x="1" y="6" width="2" height="8" fill="${print}"/>` +
  `<rect x="13" y="6" width="2" height="8" fill="${print}"/>` +
  `<path d="M5 14V8a3 3 0 0 1 6 0v6" fill="none" stroke="${print}" stroke-width="2"/>` +
  `<circle cx="8" cy="10.5" r="1.5" fill="${accent}"/>` +
  `<rect x="0" y="14" width="16" height="2" fill="${print}"/>`;

/** A standalone SVG of the mark, optionally on a lamp-black tile. */
export function markSvg(options: {
  readonly colours?: MarkColours;
  readonly tile?: boolean;
  readonly small?: boolean;
} = {}): string {
  const c = options.colours ?? colours;
  const grid = options.small ? 16 : 64;
  const shapes = options.small ? smallMarkShapes(c) : markShapes(c);
  // On a tile the mark sits inset, so the plinth does not touch the edge.
  const body = options.tile
    ? `<rect width="${grid}" height="${grid}" fill="${colours.ground}"/>` +
      (options.small ? shapes : `<g transform="translate(6 4) scale(0.8125)">${shapes}</g>`)
    : shapes;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${grid} ${grid}">${body}</svg>`;
}

/**
 * The wordmark as the site's header sets it (League Gothic, tracked 0.14em),
 * in outlines, for pages that do not load the site's fonts. 100 units to the
 * em: drawn at 0.3 it matches the header's 30 px.
 */
export const wordmark = {
  width: 213.4,
  height: 75.5,
  path: "M17 75.3Q12.6 75.3 9.6 73.8Q6.7 72.3 5 69.5Q3.2 66.8 2.5 62.8Q1.8 58.9 1.8 53.9L12.4 52.9Q12.4 55.3 12.6 57.5Q12.8 59.8 13.2 61.5Q13.7 63.3 14.6 64.3Q15.6 65.4 17 65.4Q19.4 65.4 20.4 63.2Q21.4 61 21.4 57.8Q21.4 54.6 19.8 51.2Q18.1 47.8 15.8 44.8Q11.9 39.6 9 35.1Q6.1 30.7 4.4 26.4Q2.8 22.1 2.8 17.4Q2.8 13.7 3.8 10.6Q4.7 7.5 6.5 5.1Q8.3 2.8 10.9 1.5Q13.6 0.2 16.9 0.2Q21.1 0.2 23.9 1.6Q26.8 3 28.6 5.6Q30.4 8.2 31.2 11.8Q32 15.3 32 19.7L21.4 20.7Q21.4 18.8 21.2 17Q21.1 15.1 20.6 13.5Q20.2 12 19.3 11Q18.4 10.1 17.1 10.1Q15 10.1 14.2 11.9Q13.4 13.6 13.4 16.9Q13.4 21.1 15.7 25Q17.9 28.9 21.7 34.1Q26.2 40.2 29.1 45.4Q32 50.5 32 56.8Q32 60.8 31.1 64.1Q30.3 67.5 28.5 70Q26.7 72.5 23.8 73.9Q21 75.3 17 75.3ZM59 74.5V12.1H48.8V1H80V12.1H69.8V74.5ZM112.9 75.3Q108.4 75.3 105.2 73.2Q102 71.1 100.2 67.5Q98.5 63.9 98.5 59.4V16.1Q98.5 11.5 100.2 8Q102 4.4 105.2 2.3Q108.4 0.2 112.9 0.2Q117.4 0.2 120.6 2.3Q123.8 4.4 125.6 8Q127.3 11.6 127.3 16.1V59.4Q127.3 63.9 125.6 67.5Q123.8 71.1 120.6 73.2Q117.4 75.3 112.9 75.3ZM112.9 64.8Q114.9 64.8 115.7 63.1Q116.5 61.5 116.5 59.4V16.1Q116.5 14 115.7 12.4Q114.8 10.7 112.9 10.7Q111 10.7 110.2 12.4Q109.3 14 109.3 16.1V59.4Q109.3 61.5 110.2 63.1Q111 64.8 112.9 64.8ZM148.8 74.5V1H159.6V74.5ZM195.5 75.3Q190.9 75.3 187.7 73.2Q184.5 71.2 182.8 67.6Q181.1 64 181.1 59.4V16.1Q181.1 11.6 182.8 8Q184.6 4.4 187.8 2.3Q191.1 0.2 195.5 0.2Q198.9 0.2 201.5 1.5Q204.2 2.7 206 4.9Q207.9 7 208.9 9.9Q209.9 12.8 209.9 16.1V26.2H199.8V16.1Q199.8 13.8 198.9 12.2Q197.9 10.7 195.7 10.7Q193.7 10.7 192.8 12.3Q191.9 13.9 191.9 16.1V59.4Q191.9 61.6 192.9 63.2Q193.9 64.8 195.7 64.8Q198 64.8 198.9 63.2Q199.8 61.7 199.8 59.4V49.3H209.9V59.4Q209.9 63.9 208.2 67.5Q206.4 71.1 203.2 73.2Q200 75.3 195.5 75.3Z",
} as const;
