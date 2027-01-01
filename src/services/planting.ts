import { FLOWER_MAP } from "../game/data/flowers";
import { XP_REWARDS } from "../game/data/config";
import { tileAt, tileKey } from "../game/data/map";
import { spawnDust, spawnFloat, tileCenter } from "../game/engine/fx";
import { uid } from "../game/utils/helpers";
import { useGameStore } from "../store/gameStore";
import { useGardenStore } from "../store/gardenStore";
import { useUIStore } from "../store/uiStore";
import { playSfx } from "./audio";
import { addXp } from "./levels";
import { emitGameEvent } from "./events";
import { queueSave } from "./saving";

export interface Check { ok: boolean; reason?: string }

export function checkPlant(col: number, row: number): Check {
  const tile = tileAt(col, row);
  if (!tile || tile.kind !== "soil") return { ok: false, reason: "Seeds can only be planted in soil plots." };
  const g = useGameStore.getState();
  if (!g.progress.unlockedAreas.includes(tile.area!)) return { ok: false, reason: "This plot is overgrown. Unlock it from the Garden Map!" };
  if (useGardenStore.getState().plants[tileKey(col, row)]) return { ok: false, reason: "Something is already growing here." };
  const seed = useUIStore.getState().selectedSeed;
  if (!seed) return { ok: false, reason: "Pick a seed from the bar below first." };
  if ((g.inventory.seeds[seed] ?? 0) <= 0) return { ok: false, reason: "You're out of those seeds — visit the Shop!" };
  return { ok: true };
}

/** Picks the next owned seed if the current selection has run out. */
export function autoSelectSeed() {
  const ui = useUIStore.getState();
  const seeds = useGameStore.getState().inventory.seeds;
  if (ui.selectedSeed && (seeds[ui.selectedSeed] ?? 0) > 0) return;
  const next = Object.keys(seeds).find((k) => seeds[k] > 0 && FLOWER_MAP[k]) ?? null;
  ui.selectSeed(next);
}

export function plantSeed(col: number, row: number): boolean {
  const ui = useUIStore.getState();
  const c = checkPlant(col, row);
  if (!c.ok) { playSfx("error"); ui.toast(c.reason!, "warn"); return false; }
  const seed = ui.selectedSeed!;
  if (!useGameStore.getState().removeItem("seeds", seed)) return false;
  useGardenStore.getState().setPlant(tileKey(col, row), {
    id: uid(), col, row, flowerId: seed, plantedAt: Date.now(), reducedMs: 0, wateredStage: -1,
  });
  addXp(XP_REWARDS.plant);
  emitGameEvent("FLOWER_PLANTED", { id: seed });
  spawnDust(col, row);
  const { x, y } = tileCenter(col, row);
  spawnFloat(x, y - 22, `+${XP_REWARDS.plant} XP`, "xp", "#4d7a89");
  playSfx("plant");
  autoSelectSeed();
  queueSave();
  return true;
}
