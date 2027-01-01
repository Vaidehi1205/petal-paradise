import { FLOWER_MAP, RARITY_META } from "../game/data/flowers";
import { XP_REWARDS } from "../game/data/config";
import {
  BOUQUET_MAP,
  CUSTOMER_ORDERS,
  GREENHOUSE_TOOLS,
  GREENHOUSE_UNLOCK,
  findHybridRecipe,
  type BouquetRecipe,
} from "../game/data/floraFeatures";
import { clamp, uid } from "../game/utils/helpers";
import { useGameStore } from "../store/gameStore";
import { useFeatureStore, type BreedingSlot, type GreenhousePlant } from "../store/featureStore";
import { useUIStore } from "../store/uiStore";
import { playSfx } from "./audio";
import { addXp } from "./levels";
import { emitGameEvent } from "./events";
import { queueSave } from "./saving";

// ==================== FEATURE 1: FLOWER CROSSBREEDING ====================

export function canStartBreeding(parentA: string, parentB: string): { ok: boolean; reason?: string; recipeId?: string } {
  if (!parentA || !parentB) return { ok: false, reason: "Select two parent flowers first." };
  if (parentA === parentB) return { ok: false, reason: "Pick two different flower varieties to crossbreed." };
  const recipe = findHybridRecipe(parentA, parentB);
  if (!recipe) return { ok: false, reason: "These two flowers don't harmonize. Try another pair!" };
  const g = useGameStore.getState();
  const f = useFeatureStore.getState();
  if (f.breedingSlots.filter((s) => !s.claimed).length >= 3) {
    return { ok: false, reason: "All 3 breeding pots are busy right now." };
  }
  if ((g.inventory.flowers[parentA] ?? 0) < 1) {
    return { ok: false, reason: `Harvest at least 1 ${FLOWER_MAP[parentA]?.name ?? parentA} first.` };
  }
  if ((g.inventory.flowers[parentB] ?? 0) < 1) {
    return { ok: false, reason: `Harvest at least 1 ${FLOWER_MAP[parentB]?.name ?? parentB} first.` };
  }
  if ((g.inventory.materials.golden_pollen ?? 0) < recipe.pollenCost) {
    return { ok: false, reason: `Need ${recipe.pollenCost} Golden Pollen (find while harvesting or buy in Shop).` };
  }
  if (g.player.coins < recipe.coinCost) {
    return { ok: false, reason: `Need ${recipe.coinCost} coins to prepare the soil.` };
  }
  return { ok: true, recipeId: recipe.id };
}

export function startBreeding(parentA: string, parentB: string): BreedingSlot | null {
  const ui = useUIStore.getState();
  const check = canStartBreeding(parentA, parentB);
  if (!check.ok || !check.recipeId) {
    playSfx("error");
    ui.toast(check.reason ?? "Cannot crossbreed these flowers.", "warn");
    return null;
  }
  const recipe = findHybridRecipe(parentA, parentB)!;
  const g = useGameStore.getState();
  // Spend coins & consume parents atomically after full validation
  if (!g.spend(recipe.coinCost, 0)) return null;
  g.removeItem("flowers", parentA, 1);
  g.removeItem("flowers", parentB, 1);
  if (recipe.pollenCost > 0) g.removeItem("materials", "golden_pollen", recipe.pollenCost);

  const slot: BreedingSlot = {
    id: uid(),
    parentA,
    parentB,
    recipeId: recipe.id,
    resultId: recipe.resultId,
    startedAt: Date.now(),
    durationMs: recipe.durationSec * 1000,
    claimed: false,
  };
  useFeatureStore.getState().setBreedingSlots([...useFeatureStore.getState().breedingSlots, slot]);
  playSfx("plant");
  ui.toast("Hybridization begun!", "success", "Watch the pot bloom in the Breeding Station.");
  queueSave();
  return slot;
}

export function claimBreedingSlot(slotId: string): { flowerId: string; isNew: boolean; petals: number; coins: number } | null {
  const f = useFeatureStore.getState();
  const slot = f.breedingSlots.find((s) => s.id === slotId);
  if (!slot || slot.claimed) return null;
  if (Date.now() < slot.startedAt + slot.durationMs) return null;

  // Mark claimed and remove active slot first to prevent duplicate claims
  f.setBreedingSlots(f.breedingSlots.filter((s) => s.id !== slotId));

  const g = useGameStore.getState();
  const def = FLOWER_MAP[slot.resultId];
  if (!def) return null;

  // Give both a harvested flower AND a seed packet so players can plant & breed further
  g.addItem("flowers", def.id, 1);
  g.addItem("seeds", def.id, 1);

  const isNew = !g.progress.discoveredHybrids.includes(def.id);
  const petals = isNew ? RARITY_META[def.rarity].discoveryPetals + 2 : 1;
  const coins = isNew ? Math.round(def.sellPrice * 0.6) : Math.round(def.sellPrice * 0.25);

  g.addCoins(coins);
  g.addPetals(petals);

  // Update existing Flower Journal + discoveredHybrids atomically
  useGameStore.setState((s) => ({
    progress: {
      ...s.progress,
      discoveredHybrids: isNew ? [...s.progress.discoveredHybrids, def.id] : s.progress.discoveredHybrids,
      journal: {
        ...s.progress.journal,
        [def.id]: {
          discoveredAt: s.progress.journal[def.id]?.discoveredAt ?? Date.now(),
          harvested: (s.progress.journal[def.id]?.harvested ?? 0) + 1,
        },
      },
    },
  }));

  playSfx("levelup");
  if (isNew) {
    addXp(XP_REWARDS.hybrid);
    useUIStore.getState().toast(`NEW HYBRID: ${def.name}!`, "achievement", `Recorded in Flower Journal · +${petals} petals, +${coins} coins, +${XP_REWARDS.hybrid} XP`);
    emitGameEvent("HYBRID_DISCOVERED", { id: def.id }, `hybrid:${def.id}`);
  } else {
    addXp(10);
    useUIStore.getState().toast(`Harvested ${def.name}!`, "success", `Added flower & seed · +${coins} coins, +${petals} petal`);
    queueSave();
  }
  return { flowerId: def.id, isNew, petals, coins };
}

// ==================== FEATURE 3: GREENHOUSE ====================

export function unlockGreenhouse(): boolean {
  const g = useGameStore.getState();
  const f = useFeatureStore.getState();
  const ui = useUIStore.getState();
  if (f.greenhouse.unlocked) return false;
  if (g.player.level < GREENHOUSE_UNLOCK.level) {
    playSfx("error");
    ui.toast(`Reach level ${GREENHOUSE_UNLOCK.level} to unlock the Greenhouse.`, "warn");
    return false;
  }
  if (!g.spend(GREENHOUSE_UNLOCK.costCoins, GREENHOUSE_UNLOCK.costPetals)) {
    playSfx("error");
    ui.toast(`Need ${GREENHOUSE_UNLOCK.costCoins} coins to restore the Greenhouse.`, "warn");
    return false;
  }
  f.patchGreenhouse({ unlocked: true, lastTickAt: Date.now() });
  playSfx("levelup");
  ui.toast("Greenhouse restored!", "achievement", "Cultivate rare flowers under glass.");
  emitGameEvent("AREA_UNLOCKED", { id: "greenhouse" }, "area:greenhouse");
  return true;
}

export function greenhouseEnvScore(flowerId: string, temp: number, moisture: number, light: number): number {
  const def = FLOWER_MAP[flowerId];
  if (!def) return 1;
  const dist = (val: number, range?: [number, number]) => {
    if (!range) return 0;
    if (val >= range[0] && val <= range[1]) return 0;
    return val < range[0] ? range[0] - val : val - range[1];
  };
  const penalty =
    dist(temp, def.idealTemp) * 0.04 +
    dist(moisture, def.idealMoisture) * 0.012 +
    dist(light, def.idealLight) * 0.012;
  return clamp(1.25 - penalty, 0.5, 1.35);
}

export function greenhouseProgress(plant: GreenhousePlant, now = Date.now()): number {
  const def = FLOWER_MAP[plant.flowerId];
  if (!def) return 1;
  const gh = useFeatureStore.getState().greenhouse;
  const mult = greenhouseEnvScore(plant.flowerId, gh.temp, gh.moisture, gh.light);
  const totalMs = def.growSec * 1000;
  const elapsed = Math.max(0, now - plant.plantedAt) * mult + plant.bonusMs;
  return clamp(elapsed / totalMs, 0, 1);
}

export function applyGreenhouseTool(toolId: string): boolean {
  const tool = GREENHOUSE_TOOLS.find((t) => t.id === toolId);
  if (!tool) return false;
  const f = useFeatureStore.getState();
  const gh = f.greenhouse;
  f.patchGreenhouse({
    temp: clamp(gh.temp + (tool.effect.temp ?? 0), 12, 32),
    moisture: clamp(gh.moisture + (tool.effect.moisture ?? 0), 0, 100),
    light: clamp(gh.light + (tool.effect.light ?? 0), 0, 100),
    lastTickAt: Date.now(),
  });
  playSfx(toolId === "mist_sprayer" ? "water" : "click");
  queueSave();
  return true;
}

export function buyGreenhouseSeed(flowerId: string): boolean {
  const def = FLOWER_MAP[flowerId];
  const g = useGameStore.getState();
  const ui = useUIStore.getState();
  if (!def || (!def.greenhouseOnly && def.id !== "moonflower")) return false;
  const coins = def.currency === "coins" ? def.seedCost : 0;
  const petals = def.currency === "petals" ? def.seedCost : 0;
  if (!g.spend(coins, petals)) {
    playSfx("error");
    ui.toast(`Not enough ${def.currency} for ${def.name} seed.`, "warn");
    return false;
  }
  g.addItem("seeds", flowerId, 1);
  playSfx("buy");
  ui.toast(`Bought ${def.name} seed!`, "success");
  queueSave();
  return true;
}

export function plantGreenhouseBed(bedId: string, flowerId: string): boolean {
  const f = useFeatureStore.getState();
  const g = useGameStore.getState();
  const ui = useUIStore.getState();
  if (!f.greenhouse.unlocked) return false;
  if (f.greenhouse.beds[bedId]) { ui.toast("This bed already has a plant.", "warn"); return false; }
  if ((g.inventory.seeds[flowerId] ?? 0) < 1) {
    playSfx("error");
    ui.toast("Buy or collect a seed of this flower first.", "warn");
    return false;
  }
  if (!g.removeItem("seeds", flowerId, 1)) return false;
  f.patchGreenhouse({
    beds: {
      ...f.greenhouse.beds,
      [bedId]: { bedId, flowerId, plantedAt: Date.now(), bonusMs: 0, fertilized: false },
    },
  });
  playSfx("plant");
  addXp(4);
  emitGameEvent("GREENHOUSE_PLANTED", { id: flowerId }, `greenhouse-planted:${bedId}:${Date.now()}`);
  ui.toast(`Planted ${FLOWER_MAP[flowerId]?.name}!`, "success");
  queueSave();
  return true;
}

export function fertilizeGreenhouseBed(bedId: string, materialId: "rich_fertilizer" | "star_compost"): boolean {
  const f = useFeatureStore.getState();
  const g = useGameStore.getState();
  const ui = useUIStore.getState();
  const plant = f.greenhouse.beds[bedId];
  if (!plant) return false;
  if ((g.inventory.materials[materialId] ?? 0) < 1) {
    playSfx("error");
    ui.toast(`You need ${materialId === "star_compost" ? "Starlight Compost" : "Organic Fertilizer"}.`, "warn");
    return false;
  }
  const def = FLOWER_MAP[plant.flowerId];
  if (!def) return false;
  const pct = materialId === "star_compost" ? 0.4 : 0.25;
  if (!g.removeItem("materials", materialId, 1)) return false;
  const bonus = def.growSec * 1000 * pct;
  f.patchGreenhouse({
    beds: {
      ...f.greenhouse.beds,
      [bedId]: { ...plant, bonusMs: plant.bonusMs + bonus, fertilized: true },
    },
  });
  playSfx("bloom");
  ui.toast(`Applied ${materialId === "star_compost" ? "Starlight Compost" : "Organic Fertilizer"}!`, "success");
  queueSave();
  return true;
}

export function harvestGreenhouseBed(bedId: string): boolean {
  const f = useFeatureStore.getState();
  const g = useGameStore.getState();
  const ui = useUIStore.getState();
  const plant = f.greenhouse.beds[bedId];
  if (!plant || greenhouseProgress(plant) < 1) return false;
  const nextBeds = { ...f.greenhouse.beds };
  delete nextBeds[bedId];
  f.patchGreenhouse({ beds: nextBeds });

  const def = FLOWER_MAP[plant.flowerId];
  if (!def) return false;
  const envBonus = greenhouseEnvScore(def.id, f.greenhouse.temp, f.greenhouse.moisture, f.greenhouse.light);
  const coins = Math.round(def.sellPrice * Math.max(1, envBonus));
  g.addCoins(coins);
  g.addItem("flowers", def.id, 1);
  if (Math.random() < 0.5) g.addItem("materials", "golden_pollen", 1);

  const isNew = !g.progress.journal[def.id];
  useGameStore.setState((s) => ({
    progress: {
      ...s.progress,
      journal: {
        ...s.progress.journal,
        [def.id]: {
          discoveredAt: s.progress.journal[def.id]?.discoveredAt ?? Date.now(),
          harvested: (s.progress.journal[def.id]?.harvested ?? 0) + 1,
        },
      },
    },
  }));

  if (isNew) {
    const p = RARITY_META[def.rarity].discoveryPetals;
    g.addPetals(p);
    addXp(XP_REWARDS.discover);
    ui.toast(`Discovered rare greenhouse plant: ${def.name}!`, "achievement", `+${coins} coins, +${p} petals`);
    emitGameEvent("FLOWER_DISCOVERED", { id: def.id }, `discover:${def.id}`);
  } else {
    ui.toast(`Harvested ${def.name}!`, "success", `+${coins} coins`);
  }
  addXp(XP_REWARDS.harvest + 5);
  emitGameEvent("GREENHOUSE_HARVESTED", { id: def.id });
  playSfx("harvest");
  queueSave();
  return true;
}

// ==================== FEATURE 9: FLOWER WORKSHOP & BOUQUETS ====================

export function canCraftBouquet(recipe: BouquetRecipe): { ok: boolean; missing?: string } {
  const g = useGameStore.getState();
  if (g.player.level < recipe.unlockLevel) {
    return { ok: false, missing: `Unlocks at level ${recipe.unlockLevel}` };
  }
  for (const ing of recipe.ingredients) {
    const have = g.inventory.flowers[ing.flowerId] ?? 0;
    if (have < ing.qty) {
      return { ok: false, missing: `Need ${ing.qty - have} more ${FLOWER_MAP[ing.flowerId]?.name ?? ing.flowerId}` };
    }
  }
  return { ok: true };
}

export function craftBouquet(bouquetId: string): boolean {
  const recipe = BOUQUET_MAP[bouquetId];
  const ui = useUIStore.getState();
  if (!recipe) return false;
  const check = canCraftBouquet(recipe);
  if (!check.ok) {
    playSfx("error");
    ui.toast(check.missing ?? "Missing required flowers.", "warn");
    return false;
  }
  const g = useGameStore.getState();
  // Consume ingredients after full validation
  for (const ing of recipe.ingredients) {
    g.removeItem("flowers", ing.flowerId, ing.qty);
  }
  g.addItem("bouquets", bouquetId, 1);
  addXp(recipe.xp);
  emitGameEvent("BOUQUET_CRAFTED", { id: bouquetId });
  playSfx("bloom");
  ui.toast(`Crafted ${recipe.name}!`, "success", `Added to your bag · +${recipe.xp} XP`);
  queueSave();
  return true;
}

export function sellBouquet(bouquetId: string): boolean {
  const recipe = BOUQUET_MAP[bouquetId];
  const g = useGameStore.getState();
  const ui = useUIStore.getState();
  if (!recipe || !g.removeItem("bouquets", bouquetId, 1)) return false;
  g.addCoins(recipe.sellPrice);
  g.addPetals(recipe.petals);
  playSfx("buy");
  ui.toast(`Sold ${recipe.name}!`, "success", `+${recipe.sellPrice} coins, +${recipe.petals} petals`);
  queueSave();
  return true;
}

export function fulfillOrder(orderId: string): boolean {
  const ord = CUSTOMER_ORDERS.find((o) => o.id === orderId);
  const g = useGameStore.getState();
  const ui = useUIStore.getState();
  if (!ord) return false;
  if (g.progress.completedOrders.includes(orderId)) return false;
  const recipe = BOUQUET_MAP[ord.bouquetId];
  if (!recipe || !g.removeItem("bouquets", ord.bouquetId, 1)) {
    playSfx("error");
    ui.toast(`Craft a ${recipe?.name ?? "bouquet"} first!`, "warn");
    return false;
  }
  useGameStore.setState((s) => ({
    progress: { ...s.progress, completedOrders: [...s.progress.completedOrders, orderId] },
  }));
  const coins = recipe.sellPrice + ord.bonusCoins;
  const petals = recipe.petals + ord.bonusPetals;
  g.addCoins(coins);
  g.addPetals(petals);
  addXp(25);
  playSfx("levelup");
  ui.toast(`Delivered to ${ord.customer}!`, "achievement", `+${coins} coins, +${petals} petals, +25 XP`);
  queueSave();
  return true;
}
