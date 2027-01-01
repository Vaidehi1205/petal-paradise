import { AREA_MAP } from "../game/data/map";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";
import { playSfx } from "./audio";
import { emitGameEvent } from "./events";
import { queueSave } from "./saving";

export type AreaStatus = "unlocked" | "locked-level" | "affordable" | "too-expensive";

export function areaStatus(id: string): AreaStatus {
  const g = useGameStore.getState();
  const a = AREA_MAP[id];
  if (g.progress.unlockedAreas.includes(id)) return "unlocked";
  if (g.player.level < a.unlockLevel) return "locked-level";
  if (g.player.coins < a.costCoins || g.player.petals < a.costPetals) return "too-expensive";
  return "affordable";
}

export function unlockArea(id: string): boolean {
  const ui = useUIStore.getState();
  const g = useGameStore.getState();
  const a = AREA_MAP[id];
  const status = areaStatus(id);
  if (!a || status === "unlocked") return false;
  if (status === "locked-level") { playSfx("error"); ui.toast(`Reach level ${a.unlockLevel} to unlock ${a.name}.`, "warn"); return false; }
  if (!g.spend(a.costCoins, a.costPetals)) { playSfx("error"); ui.toast("You can't afford this area yet.", "warn"); return false; }
  useGameStore.setState((s) => ({ progress: { ...s.progress, unlockedAreas: [...s.progress.unlockedAreas, id] } }));
  playSfx("levelup");
  ui.toast(`${a.name} unlocked!`, "achievement", "New plots are ready for planting.");
  emitGameEvent("AREA_UNLOCKED", { id }, `area:${id}`);
  queueSave();
  return true;
}
