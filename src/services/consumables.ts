import { FLOWERS, FLOWER_MAP, RARITY_META } from "../game/data/flowers";
import { spawnSparks, tileCenter } from "../game/engine/fx";
import { plantTotalMs, remainingMs, isReady } from "../game/systems/growth";
import { isRainbow, isRaining, summonRain } from "../game/systems/weather";
import { pickWeighted } from "../game/utils/helpers";
import { useGameStore } from "../store/gameStore";
import { useGardenStore } from "../store/gardenStore";
import { useUIStore } from "../store/uiStore";
import { playSfx } from "./audio";
import { autoSelectSeed } from "./planting";
import { queueSave } from "./saving";

export function useConsumable(id: string): boolean {
  const ui = useUIStore.getState();
  const g = useGameStore.getState();
  if ((g.inventory.consumables[id] ?? 0) <= 0) return false;

  if (id === "rain_charm") {
    if (!g.removeItem("consumables", id)) return false;
    summonRain(90_000);
    playSfx("water");
  } else if (id === "growth_tonic") {
    const plants = Object.entries(useGardenStore.getState().plants).filter(([, p]) => !isReady(p));
    if (!plants.length) { playSfx("error"); ui.toast("No growing plants to feed.", "warn"); return false; }
    if (!g.removeItem("consumables", id)) return false;
    const now = Date.now();
    plants.forEach(([key, p]) => {
      useGardenStore.getState().patchPlant(key, { reducedMs: Math.min(p.reducedMs + remainingMs(p, now) * 0.15, plantTotalMs(p) + p.reducedMs) });
      const c = tileCenter(p.col, p.row);
      spawnSparks(c.x, c.y - 10, ["#B9D5B1", "#F3DFAC", "#FFF9F0"], 8);
    });
    playSfx("bloom");
    ui.toast("The tonic works! Plants grew a little faster.", "success");
  } else if (id === "mystery_seed") {
    if (!g.removeItem("consumables", id)) return false;
    const level = g.player.level;
    const boost = (isRaining() ? 2 : 1) * (isRainbow() ? 3 : 1);
    const pool = FLOWERS.filter((f) => f.unlockLevel <= level);
    const journal = g.progress.journal;
    const pick = pickWeighted(pool, (f) => {
      let w = RARITY_META[f.rarity].weight;
      if (f.rarity !== "common") w *= boost;
      if (!journal[f.id]) w *= 1.5;
      return w;
    });
    g.addItem("seeds", pick.id, 1);
    if (!ui.selectedSeed) ui.selectSeed(pick.id);
    playSfx("butterfly");
    ui.toast(`Inside: a ${FLOWER_MAP[pick.id].name} seed!`, "success", RARITY_META[pick.rarity].label + " seed added to your inventory");
  } else return false;

  autoSelectSeed();
  queueSave();
  return true;
}
