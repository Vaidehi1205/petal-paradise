import { GRID_COLS, GRID_ROWS, TILE, WORLD_H, WORLD_W } from "../data/config";
import { useGardenStore } from "../../store/gardenStore";
import { useGameStore } from "../../store/gameStore";
import { isReady } from "../systems/growth";
import { uid } from "../utils/helpers";

/** Transient (non-persisted) world state: visiting butterflies. */
export interface Butterfly {
  id: string; x: number; y: number; vx: number; vy: number; tx: number; ty: number;
  born: number; life: number; wing: string; wing2: string; phase: number; size: number;
  collected: boolean; collectedAt: number; leaving: boolean;
}

export const butterflies: Butterfly[] = [];
const WINGS: [string, string][] = [
  ["#E9B8C7", "#B5607F"], ["#D8C6E9", "#7C5FA8"], ["#F3DFAC", "#C48F1E"], ["#91B9C6", "#4d7a89"], ["#F4A261", "#B5651D"],
];

let nextSpawn = 0;
export function resetWorld() { butterflies.length = 0; nextSpawn = Date.now() + 7000; }

function bloomTargets() {
  const out: { x: number; y: number }[] = [];
  const plants = useGardenStore.getState().plants;
  for (const p of Object.values(plants)) if (isReady(p)) out.push({ x: p.col * TILE + TILE / 2, y: p.row * TILE + TILE / 2 - 24 });
  return out;
}

function pickTarget(b: Butterfly, blooms: { x: number; y: number }[]) {
  if (blooms.length && Math.random() < 0.7) {
    const t = blooms[Math.floor(Math.random() * blooms.length)];
    b.tx = t.x + (Math.random() - 0.5) * 50; b.ty = t.y + (Math.random() - 0.5) * 40;
  } else {
    b.tx = 40 + Math.random() * (WORLD_W - 80); b.ty = 40 + Math.random() * (WORLD_H - 80);
  }
}

export function updateButterflies(dt: number, now: number) {
  const cornerOpen = useGameStore.getState().progress.unlockedAreas.includes("butterfly");
  const plantCount = Object.keys(useGardenStore.getState().plants).length;
  const blooms = bloomTargets();

  const active = butterflies.filter((b) => !b.collected && !b.leaving).length;
  if (now >= nextSpawn) {
    const eligible = blooms.length > 0 || (cornerOpen && plantCount > 0);
    if (eligible && active < (cornerOpen ? 4 : 3)) {
      const edgeLeft = Math.random() < 0.5;
      const b: Butterfly = {
        id: uid(), x: edgeLeft ? -20 : WORLD_W + 20, y: 60 + Math.random() * (WORLD_H - 120), vx: 0, vy: 0, tx: 0, ty: 0,
        born: now, life: 28000 + Math.random() * 10000, wing: "", wing2: "", phase: Math.random() * 6, size: 1, collected: false, collectedAt: 0, leaving: false,
      };
      [b.wing, b.wing2] = WINGS[Math.floor(Math.random() * WINGS.length)];
      pickTarget(b, blooms);
      butterflies.push(b);
    }
    const base = 18000 + Math.random() * 17000;
    nextSpawn = now + base / (cornerOpen ? 2 : 1) / (1 + Math.min(blooms.length, 6) * 0.12);
  }

  for (let i = butterflies.length - 1; i >= 0; i--) {
    const b = butterflies[i];
    if (b.collected) {
      b.y -= 90 * dt; b.x += Math.sin((now - b.collectedAt) / 120) * 20 * dt;
      if (now - b.collectedAt > 1400) butterflies.splice(i, 1);
      continue;
    }
    if (!b.leaving && now - b.born > b.life) {
      b.leaving = true;
      b.tx = b.x < WORLD_W / 2 ? -80 : WORLD_W + 80; b.ty = b.y - 60;
    }
    const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy) || 1;
    if (d < 18 && !b.leaving) pickTarget(b, blooms);
    const speed = b.leaving ? 80 : 46;
    const wob = Math.sin(now / 260 + b.phase) * 38;
    const ax = (dx / d) * speed + (-dy / d) * wob * 0.5;
    const ay = (dy / d) * speed + (dx / d) * wob * 0.5;
    b.vx += (ax - b.vx) * Math.min(1, dt * 2.5);
    b.vy += (ay - b.vy) * Math.min(1, dt * 2.5);
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.leaving && (b.x < -60 || b.x > WORLD_W + 60)) butterflies.splice(i, 1);
  }
}

export function hitButterfly(x: number, y: number): Butterfly | null {
  let best: Butterfly | null = null, bd = 28;
  for (const b of butterflies) {
    if (b.collected) continue;
    const d = Math.hypot(b.x - x, b.y - y);
    if (d < bd) { bd = d; best = b; }
  }
  return best;
}

export const WORLD = { GRID_COLS, GRID_ROWS };
