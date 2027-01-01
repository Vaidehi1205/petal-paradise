import { FLOWER_MAP, RARITY_META } from "../game/data/flowers";
import { XP_REWARDS } from "../game/data/config";
import { tileKey } from "../game/data/map";
import { spawnBurst, spawnCoins, spawnFloat, tileCenter } from "../game/engine/fx";
import { isReady, sellBonus, remainingMs } from "../game/systems/growth";
import { isRainbow } from "../game/systems/weather";
import { formatDuration } from "../game/utils/helpers";
import { useGameStore } from "../store/gameStore";
import { useGardenStore } from "../store/gardenStore";
import { useUIStore } from "../store/uiStore";
import { playSfx } from "./audio";
import { addXp } from "./levels";
import { emitGameEvent } from "./events";
import { queueSave } from "./saving";
import type { Check } from "./planting";

export function checkHarvest(col: number, row: number): Check {
  const p = useGardenStore.getState().plants[tileKey(col, row)];
  if (!p) return { ok: false, reason: "Nothing to harvest here." };
  if (!isReady(p)) return { ok: false, reason: `Still growing — ready in ${formatDuration(remainingMs(p))}.` };
  return { ok: true };
}

export function harvestPlant(col: number, row: number): boolean {
  const ui = useUIStore.getState();
  const c = checkHarvest(col, row);
  if (!c.ok) { playSfx("error"); ui.toast(c.reason!, "warn"); return false; }
  const key = tileKey(col, row);
  // Remove the plant FIRST: the store returns undefined if it is already gone, so a flower can never be harvested twice.
  const plant = useGardenStore.getState().removePlant(key);
  if (!plant) return false;
  const def = FLOWER_MAP[plant.flowerId];
  const g = useGameStore.getState();

  const coins = Math.round(def.sellPrice * (1 + sellBonus()));
  g.addCoins(coins);
  g.addItem("flowers", def.id);
  // Chance to collect Golden Pollen for flower crossbreeding
  if (Math.random() < 0.35) {
    g.addItem("materials", "golden_pollen", 1);
  }

  let bonusPetals = 0;
  if (useGardenStore.getState().weather.type === "rainy" && Math.random() < 0.15) bonusPetals += 1;
  if (isRainbow() && Math.random() < 0.3) bonusPetals += 1;
  if (bonusPetals) g.addPetals(bonusPetals);

  const { x, y } = tileCenter(col, row);
  spawnBurst(col, row, [def.petal, def.petalEdge, "#FFF9F0"], 16);
  spawnCoins(col, row, 5);
  spawnFloat(x, y - 28, `+${coins}`, "coin", "#8a6a1a");
  spawnFloat(x, y - 44, `+${XP_REWARDS.harvest} XP`, "xp", "#4d7a89");
  if (bonusPetals) spawnFloat(x, y - 60, `+${bonusPetals}`, "petal", "#9C3553");

  // journal + discovery
  const journal = useGameStore.getState().progress.journal;
  const isNew = !journal[def.id];
  useGameStore.setState((s) => ({
    progress: {
      ...s.progress,
      journal: { ...s.progress.journal, [def.id]: { discoveredAt: s.progress.journal[def.id]?.discoveredAt ?? Date.now(), harvested: (s.progress.journal[def.id]?.harvested ?? 0) + 1 } },
    },
  }));

  addXp(XP_REWARDS.harvest);
  emitGameEvent("FLOWER_HARVESTED", { id: def.id });
  playSfx("harvest");

  if (isNew) {
    const petals = RARITY_META[def.rarity].discoveryPetals;
    g.addPetals(petals);
    spawnFloat(x, y - 76, `+${petals}`, "petal", "#9C3553");
    ui.toast(`New flower discovered: ${def.name}!`, "achievement", `Added to your Flower Journal · +${petals} petals · +${XP_REWARDS.discover} XP`);
    addXp(XP_REWARDS.discover);
    emitGameEvent("FLOWER_DISCOVERED", { id: def.id }, `discover:${def.id}`);
  }
  queueSave();
  return true;
}
