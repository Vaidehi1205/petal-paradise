import { XP_REWARDS, WATER_BASE_REDUCTION } from "../game/data/config";
import { tileKey } from "../game/data/map";
import { spawnDroplets, spawnFloat, tileCenter } from "../game/engine/fx";
import { canBeWatered, plantStage, remainingMs, waterReduction } from "../game/systems/growth";
import { useGardenStore } from "../store/gardenStore";
import { useUIStore } from "../store/uiStore";
import { playSfx } from "./audio";
import { addXp } from "./levels";
import { emitGameEvent } from "./events";
import { queueSave } from "./saving";
import type { Check } from "./planting";

export function checkWater(col: number, row: number): Check {
  const p = useGardenStore.getState().plants[tileKey(col, row)];
  if (!p) return { ok: false, reason: "Nothing to water here — plant a seed first." };
  const now = Date.now();
  if (plantStage(p, now) >= 3) return { ok: false, reason: "This flower is fully bloomed — harvest it!" };
  if (!canBeWatered(p, now)) return { ok: false, reason: "Already watered for this growth stage. Wait for it to sprout further." };
  return { ok: true };
}

function applyWater(key: string, pct: number) {
  const g = useGardenStore.getState();
  const p = g.plants[key];
  if (!p) return false;
  const now = Date.now();
  if (!canBeWatered(p, now)) return false;
  const skip = remainingMs(p, now) * pct;
  g.patchPlant(key, { reducedMs: p.reducedMs + skip, wateredStage: plantStage(p, now) });
  return true;
}

export function waterPlant(col: number, row: number): boolean {
  const ui = useUIStore.getState();
  const c = checkWater(col, row);
  if (!c.ok) { playSfx("error"); ui.toast(c.reason!, "warn"); return false; }
  const pct = waterReduction();
  if (!applyWater(tileKey(col, row), pct)) return false;
  spawnDroplets(col, row);
  const { x, y } = tileCenter(col, row);
  spawnFloat(x, y - 30, `-${Math.round(pct * 100)}% time`, "none", "#4d7a89");
  playSfx("water");
  addXp(XP_REWARDS.water);
  emitGameEvent("FLOWER_WATERED");
  queueSave();
  return true;
}

/** Rain gently waters every eligible plant (no XP, no quest credit). */
export function rainWaterAll() {
  const plants = Object.entries(useGardenStore.getState().plants);
  let any = false;
  for (const [key, p] of plants) {
    if (applyWater(key, WATER_BASE_REDUCTION)) { spawnDroplets(p.col, p.row); any = true; }
  }
  if (any) queueSave();
}
