import { GRID_COLS, GRID_ROWS, TILE, WORLD_H, WORLD_W } from "../data/config";
import { AREAS, TILES, areaBounds, type AreaId } from "../data/map";
import { mulberry32, shade } from "../utils/helpers";

export type Rnd = () => number;
export const TAU = Math.PI * 2;
/** padding of paper around the painted garden */
export const MARGIN = 22;
export const LAYER_W = WORLD_W + MARGIN * 2;
export const LAYER_H = WORLD_H + MARGIN * 2;

/* ------------------------------------------------------------------ brush helpers */

export function smoothClosed(ctx: CanvasRenderingContext2D, pts: number[][]) {
  const n = pts.length;
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  ctx.beginPath();
  const m0 = mid(pts[n - 1], pts[0]);
  ctx.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) {
    const p = pts[i], m = mid(p, pts[(i + 1) % n]);
    ctx.quadraticCurveTo(p[0], p[1], m[0], m[1]);
  }
  ctx.closePath();
}

export function blobPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, rnd: Rnd, wob = 0.08, n = 9) {
  const pts: number[][] = [];
  const off = rnd() * TAU;
  for (let i = 0; i < n; i++) {
    const a = off + (i / n) * TAU;
    const k = 1 + (rnd() - 0.5) * 2 * wob;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  smoothClosed(ctx, pts);
}

/** Watercolour fill: flat wash, pooled darker edge, and a soft hand-drawn outline. */
export function wash(ctx: CanvasRenderingContext2D, fill: string, stroke?: string | null, lw = 1.6, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = 0.94 * alpha;
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.globalAlpha = 0.28 * alpha;
  ctx.lineWidth = lw * 4;
  ctx.strokeStyle = shade(fill, -0.22);
  ctx.stroke();
  ctx.restore();
  if (stroke !== null) {
    ctx.globalAlpha = 0.78 * alpha;
    ctx.lineWidth = lw;
    ctx.lineJoin = "round";
    ctx.strokeStyle = stroke ?? shade(fill, -0.38);
    ctx.stroke();
  }
  ctx.restore();
}

export interface BlobOpts { wob?: number; n?: number; stroke?: string | null; lw?: number; alpha?: number }
export function blob(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, fill: string, rnd: Rnd, o: BlobOpts = {}) {
  blobPath(ctx, cx, cy, rx, ry, rnd, o.wob ?? 0.07, o.n ?? 9);
  wash(ctx, fill, o.stroke, o.lw ?? 1.5, o.alpha ?? 1);
}

export function roughLine(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, lw: number, rnd: Rnd, jit = 1.2) {
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1 + (rnd() - 0.5) * jit, y1 + (rnd() - 0.5) * jit);
  ctx.quadraticCurveTo((x1 + x2) / 2 + (rnd() - 0.5) * jit * 2, (y1 + y2) / 2 + (rnd() - 0.5) * jit * 2, x2 + (rnd() - 0.5) * jit, y2 + (rnd() - 0.5) * jit);
  ctx.stroke();
  ctx.restore();
}

export function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, rnd: Rnd, r = 3, stroke?: string | null) {
  const j = () => (rnd() - 0.5) * 1.2;
  ctx.beginPath();
  ctx.roundRect(x + j(), y + j(), w + j(), h + j(), r);
  wash(ctx, fill, stroke, 1.3);
}

export function leaf(ctx: CanvasRenderingContext2D, x: number, y: number, ang: number, len: number, wid: number, fill = "#8DB884") {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -wid * 1.25, len, 0);
  ctx.quadraticCurveTo(len * 0.45, wid * 1.25, 0, 0);
  wash(ctx, fill, "#536B50", 1.2);
  ctx.strokeStyle = "rgba(83,107,80,0.55)"; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(1, 0); ctx.quadraticCurveTo(len * 0.5, wid * 0.1, len * 0.85, 0); ctx.stroke();
  ctx.restore();
}

export function shadowEllipse(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, a = 0.2) {
  ctx.save();
  ctx.fillStyle = `rgba(60,70,50,${a})`;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

export function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color = "#FFF9F0", alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -s); ctx.quadraticCurveTo(0, 0, s, 0); ctx.quadraticCurveTo(0, 0, 0, s); ctx.quadraticCurveTo(0, 0, -s, 0); ctx.quadraticCurveTo(0, 0, 0, -s);
  ctx.fill();
  ctx.restore();
}

let paperCanvas: HTMLCanvasElement | null = null;
export function paperPattern(ctx: CanvasRenderingContext2D) {
  if (!paperCanvas) {
    paperCanvas = document.createElement("canvas");
    paperCanvas.width = paperCanvas.height = 160;
    const c = paperCanvas.getContext("2d")!;
    const rnd = mulberry32(99);
    for (let i = 0; i < 1400; i++) {
      const g = rnd() < 0.5 ? 255 : 90;
      c.fillStyle = `rgba(${g},${g},${Math.floor(g * 0.9)},${0.04 + rnd() * 0.07})`;
      c.fillRect(rnd() * 160, rnd() * 160, 1 + rnd() * 1.6, 1 + rnd() * 1.6);
    }
    for (let i = 0; i < 40; i++) {
      c.strokeStyle = `rgba(120,100,70,${0.03 + rnd() * 0.03})`;
      c.beginPath(); const x = rnd() * 160, y = rnd() * 160; c.moveTo(x, y); c.lineTo(x + (rnd() - 0.5) * 18, y + (rnd() - 0.5) * 18); c.stroke();
    }
  }
  return ctx.createPattern(paperCanvas, "repeat")!;
}

/* ------------------------------------------------------------------ terrain */

const GRASS = "#B9D5B1";

function grassTufts(ctx: CanvasRenderingContext2D, x: number, y: number, rnd: Rnd, n: number) {
  ctx.save();
  ctx.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const px = x + 6 + rnd() * (TILE - 12), py = y + 10 + rnd() * (TILE - 14);
    ctx.strokeStyle = rnd() < 0.5 ? "rgba(83,107,80,0.55)" : "rgba(111,154,104,0.8)";
    ctx.lineWidth = 1.3;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath(); ctx.moveTo(px + k * 2.5, py); ctx.quadraticCurveTo(px + k * 3.5, py - 4, px + k * 5, py - 7 - rnd() * 2); ctx.stroke();
    }
  }
  ctx.restore();
}

function tinyFlower(ctx: CanvasRenderingContext2D, x: number, y: number, rnd: Rnd) {
  const cols = ["#FFF9F0", "#E9B8C7", "#F3DFAC", "#D8C6E9"];
  const c = cols[Math.floor(rnd() * cols.length)];
  ctx.save();
  ctx.fillStyle = c; ctx.strokeStyle = "rgba(83,107,80,0.4)"; ctx.lineWidth = 0.7;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, 1.8, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = "#E3B341"; ctx.beginPath(); ctx.arc(x, y, 1.4, 0, TAU); ctx.fill();
  ctx.restore();
}

function drawTree(ctx: CanvasRenderingContext2D, col: number, row: number, rnd: Rnd) {
  const cx = col * TILE + TILE / 2, base = row * TILE + TILE - 6;
  shadowEllipse(ctx, cx + 4, base, 28, 8, 0.22);
  // trunk
  ctx.beginPath();
  ctx.moveTo(cx - 6, base); ctx.quadraticCurveTo(cx - 5, base - 18, cx - 4, base - 30); ctx.lineTo(cx + 4, base - 30); ctx.quadraticCurveTo(cx + 6, base - 16, cx + 7, base);
  ctx.closePath();
  wash(ctx, "#A57B5C", "#6e4d37", 1.6);
  const greens = ["#7BA874", "#8DB884", "#6F9A68", "#9CC593"];
  const tops: [number, number, number, number][] = [[-14, -40, 22, 20], [14, -38, 21, 19], [0, -56, 24, 22], [-4, -34, 26, 18]];
  tops.forEach(([dx, dy, rx, ry], i) => blob(ctx, cx + dx, base + dy, rx, ry, greens[i % greens.length], rnd, { wob: 0.1, n: 10, stroke: "#536B50", lw: 1.7 }));
  // light patches
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = "#E4F2D6";
  ctx.beginPath(); ctx.ellipse(cx - 8, base - 62, 9, 5, -0.4, 0, TAU); ctx.fill(); ctx.restore();
  if (rnd() < 0.6) for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? "#E9B8C7" : "#FFF9F0"; ctx.strokeStyle = "rgba(83,107,80,0.4)"; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.arc(cx - 24 + rnd() * 48, base - 70 + rnd() * 40, 2.4, 0, TAU); ctx.fill(); ctx.stroke();
  }
}

function drawBush(ctx: CanvasRenderingContext2D, col: number, row: number, rnd: Rnd) {
  const cx = col * TILE + TILE / 2, cy = row * TILE + TILE * 0.62;
  shadowEllipse(ctx, cx + 2, cy + 18, 26, 7, 0.2);
  blob(ctx, cx - 11, cy + 2, 17, 14, "#7FAE78", rnd, { wob: 0.1, stroke: "#536B50" });
  blob(ctx, cx + 11, cy + 3, 17, 13, "#6F9A68", rnd, { wob: 0.1, stroke: "#536B50" });
  blob(ctx, cx, cy - 6, 18, 15, "#8DB884", rnd, { wob: 0.1, stroke: "#536B50" });
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = "#D9627F"; ctx.strokeStyle = "#9C3553"; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.arc(cx - 16 + rnd() * 32, cy - 10 + rnd() * 18, 2.3, 0, TAU); ctx.fill(); ctx.stroke();
  }
}

function drawRock(ctx: CanvasRenderingContext2D, col: number, row: number, rnd: Rnd) {
  const cx = col * TILE + TILE / 2, cy = row * TILE + TILE * 0.66;
  shadowEllipse(ctx, cx + 3, cy + 14, 24, 7, 0.22);
  blob(ctx, cx - 8, cy + 3, 16, 12, "#B5AEA3", rnd, { wob: 0.1, stroke: "#6f685d" });
  blob(ctx, cx + 10, cy + 6, 11, 8, "#C8C1B5", rnd, { wob: 0.1, stroke: "#6f685d" });
  blob(ctx, cx - 2, cy - 2, 13, 10, "#CFC8BB", rnd, { wob: 0.1, stroke: "#6f685d" });
  ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = "#6E9A5E";
  ctx.beginPath(); ctx.ellipse(cx - 12, cy + 8, 6, 2.4, 0, 0, TAU); ctx.fill(); ctx.restore();
}

function drawFence(ctx: CanvasRenderingContext2D, col: number, row: number, rnd: Rnd) {
  const x = col * TILE, y = row * TILE;
  const left = TILES[row][col - 1]?.kind === "fence", right = TILES[row][col + 1]?.kind === "fence";
  const x0 = left ? x - 2 : x + 8, x1 = right ? x + TILE + 2 : x + TILE - 8;
  shadowEllipse(ctx, x + TILE / 2, y + 50, 30, 5, 0.16);
  [y + 30, y + 42].forEach((ry) => roughLine(ctx, x0, ry, x1, ry, "#8a6347", 5, rnd, 0.8));
  [y + 30, y + 42].forEach((ry) => roughLine(ctx, x0, ry - 0.5, x1, ry - 0.5, "#D4A574", 2.6, rnd, 0.8));
  [0.25, 0.75].forEach((f) => {
    const px = x + TILE * f;
    ctx.beginPath();
    ctx.moveTo(px - 5, y + 50); ctx.lineTo(px - 5, y + 20); ctx.lineTo(px, y + 14); ctx.lineTo(px + 5, y + 20); ctx.lineTo(px + 5, y + 50); ctx.closePath();
    wash(ctx, "#E0BE8F", "#7b5a3f", 1.5);
  });
}

function drawWaterTile(ctx: CanvasRenderingContext2D, col: number, row: number, rnd: Rnd, phase: "shore" | "water") {
  const cx = col * TILE + TILE / 2, cy = row * TILE + TILE / 2;
  if (phase === "shore") blob(ctx, cx, cy, 40, 40, "#E3D2A0", rnd, { wob: 0.05, n: 10, stroke: null });
  else {
    blob(ctx, cx, cy, 35, 35, "#91B9C6", rnd, { wob: 0.05, n: 10, stroke: "#4d7a89", lw: 1.6 });
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = "#B9DAE4";
    ctx.beginPath(); ctx.ellipse(cx - 6, cy - 8, 14, 6, -0.2, 0, TAU); ctx.fill(); ctx.restore();
  }
}

function drawLilyPad(ctx: CanvasRenderingContext2D, x: number, y: number, rnd: Rnd) {
  ctx.beginPath(); ctx.arc(x, y, 9, 0.4, TAU - 0.2); ctx.lineTo(x, y); ctx.closePath();
  wash(ctx, "#8DB884", "#536B50", 1.3);
  ctx.fillStyle = "#E9B8C7"; ctx.strokeStyle = "#B5607F"; ctx.lineWidth = 1;
  if (rnd() < 0.6) { ctx.beginPath(); ctx.arc(x + 1, y - 2, 3, 0, TAU); ctx.fill(); ctx.stroke(); }
}

function drawSoilTile(ctx: CanvasRenderingContext2D, col: number, row: number, rnd: Rnd) {
  const x = col * TILE, y = row * TILE;
  blob(ctx, x + TILE / 2, y + TILE / 2, 30, 30, "#B58A6B", rnd, { wob: 0.035, n: 12, stroke: "#7b5a3f", lw: 1.7 });
  ctx.save(); ctx.globalAlpha = 0.7; ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const yy = y + 20 + i * 12;
    ctx.strokeStyle = "#8a6347"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(x + 12, yy); ctx.bezierCurveTo(x + 24, yy - 3, x + 38, yy + 3, x + 52, yy - 1); ctx.stroke();
  }
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? "#9b7658" : "#cfa98a";
    ctx.beginPath(); ctx.arc(x + 10 + rnd() * 44, y + 10 + rnd() * 44, 1 + rnd() * 1.3, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function drawLockedTile(ctx: CanvasRenderingContext2D, col: number, row: number, rnd: Rnd) {
  const x = col * TILE, y = row * TILE;
  blob(ctx, x + TILE / 2, y + TILE / 2, 30, 30, "#9DBE95", rnd, { wob: 0.06, n: 10, stroke: "#6F9A68", lw: 1.3, alpha: 0.9 });
  grassTufts(ctx, x, y, rnd, 5);
  ctx.save(); ctx.strokeStyle = "rgba(110,77,55,0.7)"; ctx.lineWidth = 1.4; ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const sx = x + 8 + rnd() * 48, sy = y + 12 + rnd() * 40;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.bezierCurveTo(sx + 8, sy - 6, sx + 14, sy + 6, sx + 20, sy - 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx + 9, sy - 2); ctx.lineTo(sx + 11, sy - 6); ctx.moveTo(sx + 14, sy + 2); ctx.lineTo(sx + 17, sy + 5); ctx.stroke();
  }
  ctx.restore();
}

function drawLockSign(ctx: CanvasRenderingContext2D, cx: number, cy: number, level: number, rnd: Rnd) {
  shadowEllipse(ctx, cx + 3, cy + 26, 24, 6, 0.22);
  roughLine(ctx, cx - 14, cy + 26, cx - 14, cy - 4, "#7b5a3f", 5, rnd, 0.6);
  roughLine(ctx, cx + 14, cy + 26, cx + 14, cy - 4, "#7b5a3f", 5, rnd, 0.6);
  box(ctx, cx - 28, cy - 24, 56, 34, "#E0BE8F", rnd, 6, "#7b5a3f");
  // padlock
  ctx.strokeStyle = "#6e4d37"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx - 9, cy - 8, 5.5, Math.PI, TAU); ctx.stroke();
  box(ctx, cx - 16, cy - 8, 14, 11, "#F2C14E", rnd, 3, "#8a6a1a");
  ctx.fillStyle = "#6e4d37"; ctx.beginPath(); ctx.arc(cx - 9, cy - 3, 1.6, 0, TAU); ctx.fill();
  ctx.fillStyle = "#536B50"; ctx.font = "800 13px Nunito, sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(`Lv${level}`, cx + 2, cy - 3);
}

/** Paints the whole static garden (ground, paths, soil, scenery) in world coordinates, with MARGIN paper around it. */
export function drawTerrain(ctx: CanvasRenderingContext2D, unlocked: Set<string>) {
  const rnd = mulberry32(4242);
  ctx.save();
  ctx.fillStyle = "#FFF6E4";
  ctx.fillRect(0, 0, LAYER_W, LAYER_H);
  ctx.translate(MARGIN, MARGIN);

  // painted rectangle with wobbly edge
  const edge: number[][] = [];
  const steps = 14;
  for (let i = 0; i < steps; i++) edge.push([(i / steps) * WORLD_W, -4 + (rnd() - 0.5) * 6]);
  for (let i = 0; i < steps / 2; i++) edge.push([WORLD_W + 4 + (rnd() - 0.5) * 6, (i / (steps / 2)) * WORLD_H]);
  for (let i = steps; i > 0; i--) edge.push([(i / steps) * WORLD_W, WORLD_H + 4 + (rnd() - 0.5) * 6]);
  for (let i = steps / 2; i > 0; i--) edge.push([-4 + (rnd() - 0.5) * 6, (i / (steps / 2)) * WORLD_H]);
  ctx.save();
  smoothClosed(ctx, edge);
  ctx.clip();
  ctx.fillStyle = GRASS;
  ctx.fillRect(-10, -10, WORLD_W + 20, WORLD_H + 20);
  // big watercolour washes
  for (let i = 0; i < 34; i++) {
    ctx.globalAlpha = 0.16 + rnd() * 0.1;
    ctx.fillStyle = rnd() < 0.5 ? "#A5C99C" : "#CDE3C0";
    blobPath(ctx, rnd() * WORLD_W, rnd() * WORLD_H, 50 + rnd() * 80, 40 + rnd() * 60, rnd, 0.2, 9);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // grass details
  for (let r = 0; r < GRID_ROWS; r++) for (let c = 0; c < GRID_COLS; c++) {
    const k = TILES[r][c].kind;
    if (k === "grass" || k === "tree" || k === "bush" || k === "rock" || k === "fence") {
      grassTufts(ctx, c * TILE, r * TILE, rnd, k === "grass" ? 3 : 2);
      if (k === "grass" && rnd() < 0.35) tinyFlower(ctx, c * TILE + 10 + rnd() * 44, r * TILE + 12 + rnd() * 40, rnd);
    }
  }

  // paths (all bases first so they merge) then stones
  const pathTiles: [number, number][] = [];
  const waterTiles: [number, number][] = [];
  for (let r = 0; r < GRID_ROWS; r++) for (let c = 0; c < GRID_COLS; c++) {
    if (TILES[r][c].kind === "path") pathTiles.push([c, r]);
    if (TILES[r][c].kind === "water") waterTiles.push([c, r]);
  }
  pathTiles.forEach(([c, r]) => blob(ctx, c * TILE + TILE / 2, r * TILE + TILE / 2, 35, 35, "#EBDAAB", rnd, { wob: 0.05, n: 10, stroke: null }));
  pathTiles.forEach(([c, r]) => {
    for (let i = 0; i < 4; i++) {
      const sx = c * TILE + 12 + (i % 2) * 28 + rnd() * 6, sy = r * TILE + 14 + Math.floor(i / 2) * 28 + rnd() * 6;
      blob(ctx, sx, sy, 9 + rnd() * 3, 7 + rnd() * 2, rnd() < 0.5 ? "#F6EBC8" : "#DDC995", rnd, { wob: 0.12, n: 7, stroke: "#B99B63", lw: 1.1 });
    }
  });
  waterTiles.forEach(([c, r]) => drawWaterTile(ctx, c, r, rnd, "shore"));
  waterTiles.forEach(([c, r]) => drawWaterTile(ctx, c, r, rnd, "water"));
  if (waterTiles.length) {
    const [c0, r0] = waterTiles[0];
    drawLilyPad(ctx, (c0 + 1) * TILE + 6, r0 * TILE + 38, rnd);
    drawLilyPad(ctx, (c0 + 0) * TILE + 38, (r0 + 1) * TILE + 20, rnd);
  }

  // soil
  for (let r = 0; r < GRID_ROWS; r++) for (let c = 0; c < GRID_COLS; c++) {
    const t = TILES[r][c];
    if (t.kind !== "soil") continue;
    if (unlocked.has(t.area!)) drawSoilTile(ctx, c, r, rnd); else drawLockedTile(ctx, c, r, rnd);
  }
  ctx.restore(); // unclip

  // upright scenery in row order
  for (let r = 0; r < GRID_ROWS; r++) for (let c = 0; c < GRID_COLS; c++) {
    switch (TILES[r][c].kind) {
      case "fence": drawFence(ctx, c, r, rnd); break;
      case "rock": drawRock(ctx, c, r, rnd); break;
      case "bush": drawBush(ctx, c, r, rnd); break;
      case "tree": drawTree(ctx, c, r, rnd); break;
    }
  }

  // lock signs for locked areas
  AREAS.forEach((a) => {
    if (a.id === "meadow" || unlocked.has(a.id)) return;
    const b = areaBounds(a.id as AreaId);
    drawLockSign(ctx, ((b.minC + b.maxC + 1) / 2) * TILE, ((b.minR + b.maxR + 1) / 2) * TILE, a.unlockLevel, rnd);
  });

  // hand-drawn border
  ctx.strokeStyle = "rgba(83,107,80,0.65)"; ctx.lineWidth = 2.2; ctx.lineJoin = "round";
  for (let pass = 0; pass < 2; pass++) {
    smoothClosed(ctx, edge.map(([x, y]) => [x + (rnd() - 0.5) * 2.5, y + (rnd() - 0.5) * 2.5]));
    ctx.stroke();
  }
  ctx.restore();

  // paper grain over everything
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = paperPattern(ctx);
  ctx.fillRect(0, 0, LAYER_W, LAYER_H);
  ctx.restore();
}

