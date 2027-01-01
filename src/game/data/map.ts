import { GRID_COLS, GRID_ROWS } from "./config";

export type TileKind = "grass" | "path" | "soil" | "fence" | "tree" | "bush" | "rock" | "water";
export type AreaId = "meadow" | "butterfly" | "lavender" | "pond" | "forest";

export interface Tile { kind: TileKind; area?: AreaId }

export interface AreaDef {
  id: AreaId;
  name: string;
  description: string;
  unlockLevel: number;
  costCoins: number;
  costPetals: number;
  color: string;
}

export const AREAS: AreaDef[] = [
  { id: "meadow", name: "Starter Meadow", description: "Your cozy inherited patch of soil. Every garden begins here.", unlockLevel: 1, costCoins: 0, costPetals: 0, color: "#B9D5B1" },
  { id: "butterfly", name: "Butterfly Corner", description: "A sunny nook that butterflies simply adore. Visitors arrive twice as often.", unlockLevel: 3, costCoins: 150, costPetals: 0, color: "#F3DFAC" },
  { id: "lavender", name: "Lavender Hill", description: "A gentle purple slope with six more plots for your blooms.", unlockLevel: 5, costCoins: 400, costPetals: 0, color: "#D8C6E9" },
  { id: "pond", name: "Secret Pond", description: "A hidden pond with rich, damp soil along its banks.", unlockLevel: 8, costCoins: 900, costPetals: 20, color: "#91B9C6" },
  { id: "forest", name: "Enchanted Flower Forest", description: "A glade among ancient trees where rare flowers feel at home.", unlockLevel: 12, costCoins: 2000, costPetals: 60, color: "#E9B8C7" },
];
export const AREA_MAP: Record<string, AreaDef> = Object.fromEntries(AREAS.map((a) => [a.id, a]));

// Legend: . grass  p path  F fence  T tree  B bush  R rock  W water
//         S meadow plot  b butterfly plot  L lavender plot  P pond plot  E forest plot
const LAYOUT = [
  "TB.bbb.LLLBT",
  "T..bbb.LLL.T",
  "FF.pppppp.FF",
  "B.SSSSpEEEET",
  "..SSSSpEEEET",
  "R.SSSSpT.BRB",
  ".ppppppPPPWW",
  "pp.....PPPWW",
];

const CHAR_KIND: Record<string, Tile> = {
  ".": { kind: "grass" },
  p: { kind: "path" },
  F: { kind: "fence" },
  T: { kind: "tree" },
  B: { kind: "bush" },
  R: { kind: "rock" },
  W: { kind: "water" },
  S: { kind: "soil", area: "meadow" },
  b: { kind: "soil", area: "butterfly" },
  L: { kind: "soil", area: "lavender" },
  P: { kind: "soil", area: "pond" },
  E: { kind: "soil", area: "forest" },
};

export const TILES: Tile[][] = LAYOUT.map((row) => row.split("").map((c) => CHAR_KIND[c] ?? { kind: "grass" }));

export const inBounds = (col: number, row: number) => col >= 0 && row >= 0 && col < GRID_COLS && row < GRID_ROWS;
export const tileAt = (col: number, row: number): Tile | null => (inBounds(col, row) ? TILES[row][col] : null);
export const tileKey = (col: number, row: number) => `${col},${row}`;

export const areaPlotCount = (id: AreaId) => TILES.flat().filter((t) => t.area === id).length;

export function areaBounds(id: AreaId) {
  let minC = 99, minR = 99, maxC = -1, maxR = -1;
  TILES.forEach((row, r) => row.forEach((t, c) => {
    if (t.area === id) { minC = Math.min(minC, c); minR = Math.min(minR, r); maxC = Math.max(maxC, c); maxR = Math.max(maxR, r); }
  }));
  return { minC, minR, maxC, maxR };
}
