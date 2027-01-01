import { AQUATIC_MAP, EXPLORE_ZONES, POND_DECOS, POND_UNLOCK } from "../game/data/worldFeatures";
import { XP_REWARDS } from "../game/data/config";
import { uid } from "../game/utils/helpers";
import { useGameStore } from "../store/gameStore";
import { useFeatureStore } from "../store/featureStore";
import { useUIStore } from "../store/uiStore";
import { playSfx } from "./audio";
import { addXp } from "./levels";
import { emitGameEvent } from "./events";
import { queueSave } from "./saving";

// ==================== FEATURE 6: SECRET GARDEN EXPLORATION ====================

export function completePuzzleAndClaim(zoneId: string): boolean {
  const zone = EXPLORE_ZONES.find((z) => z.id === zoneId);
  const g = useGameStore.getState();
  const ui = useUIStore.getState();
  if (!zone) return false;
  if (g.player.level < zone.unlockLevel) {
    ui.toast(`Reach level ${zone.unlockLevel} to explore ${zone.name}.`, "warn");
    return false;
  }
  const zoneIndex = EXPLORE_ZONES.findIndex((z) => z.id === zoneId);
  if (zoneIndex > 0) {
    const previous = EXPLORE_ZONES[zoneIndex - 1];
    if (!g.progress.claimedTreasures.includes(previous.treasureId)) {
      ui.toast(`Open ${previous.name} before exploring deeper.`, "warn");
      return false;
    }
  }

  // Prevent duplicate treasure rewards!
  if (g.progress.claimedTreasures.includes(zone.treasureId)) {
    ui.toast("You already claimed this treasure chest!", "info");
    return false;
  }

  useGameStore.setState((s) => {
    const nextSolved = s.progress.solvedPuzzles.includes(zone.id)
      ? s.progress.solvedPuzzles
      : [...s.progress.solvedPuzzles, zone.id];
    const nextClaimed = [...s.progress.claimedTreasures, zone.treasureId];
    const nextIdx = EXPLORE_ZONES.findIndex((z) => z.id === zone.id) + 1;
    const nextZone = EXPLORE_ZONES[nextIdx];
    const nextLocs =
      nextZone && !s.progress.unlockedLocations.includes(nextZone.id)
        ? [...s.progress.unlockedLocations, nextZone.id]
        : s.progress.unlockedLocations;
    return {
      progress: {
        ...s.progress,
        solvedPuzzles: nextSolved,
        claimedTreasures: nextClaimed,
        unlockedLocations: nextLocs,
      },
    };
  });

  const store = useGameStore.getState();
  store.addCoins(zone.reward.coins);
  store.addPetals(zone.reward.petals);
  if (zone.reward.seeds) {
    Object.entries(zone.reward.seeds).forEach(([id, n]) => store.addItem("seeds", id, n));
  }
  if (zone.reward.materials) {
    Object.entries(zone.reward.materials).forEach(([id, n]) => store.addItem("materials", id, n));
  }
  if (zone.reward.furniture) {
    store.addItem("furniture", zone.reward.furniture, 1);
  }
  addXp(XP_REWARDS.treasure);
  playSfx("levelup");
  ui.toast(
    `Treasure opened: ${zone.name}!`,
    "achievement",
    `+${zone.reward.coins} coins, +${zone.reward.petals} petals & special gifts!`
  );
  emitGameEvent("TREASURE_FOUND", { id: zone.treasureId }, `treasure:${zone.treasureId}`);
  queueSave();
  return true;
}

// ==================== FEATURE 8: MINI POND ====================

export function unlockPond(): boolean {
  const g = useGameStore.getState();
  const f = useFeatureStore.getState();
  const ui = useUIStore.getState();
  if (f.pond.unlocked) return false;
  if (g.player.level < POND_UNLOCK.level) {
    playSfx("error");
    ui.toast(`Reach level ${POND_UNLOCK.level} to unlock the pond.`, "warn");
    return false;
  }
  if (!g.spend(POND_UNLOCK.costCoins, POND_UNLOCK.costPetals)) {
    playSfx("error");
    ui.toast(`Need ${POND_UNLOCK.costCoins} coins to restore the Mini Pond.`, "warn");
    return false;
  }
  // Come with a starter Sunny Goldfish & Lily Pad!
  f.patchPond({
    unlocked: true,
    creatures: [
      { id: uid(), speciesId: "goldfish", name: "Sunny Goldfish", x: 35, y: 55, happiness: 90, adoptedAt: Date.now() },
    ],
  });
  if (!g.progress.discoveredAquatic.includes("goldfish")) {
    useGameStore.setState((s) => ({
      progress: { ...s.progress, discoveredAquatic: [...s.progress.discoveredAquatic, "goldfish"] },
    }));
    emitGameEvent("FISH_DISCOVERED", { id: "goldfish" }, "fish:goldfish");
  }
  playSfx("levelup");
  ui.toast("Mini Pond unlocked!", "achievement", "A cheerful Sunny Goldfish moved right in.");
  emitGameEvent("AREA_UNLOCKED", { id: "pond" }, "area:pond");
  queueSave();
  return true;
}

export function addPondCreature(speciesId: string): boolean {
  const sp = AQUATIC_MAP[speciesId];
  const g = useGameStore.getState();
  const f = useFeatureStore.getState();
  const ui = useUIStore.getState();
  if (!sp || !f.pond.unlocked) return false;
  if (!g.spend(sp.costCoins, sp.costPetals)) {
    playSfx("error");
    ui.toast(`Not enough currency for ${sp.name}.`, "warn");
    return false;
  }
  f.patchPond({
    creatures: [
      ...f.pond.creatures,
      {
        id: uid(),
        speciesId,
        name: sp.name,
        x: 18 + Math.random() * 64,
        y: 25 + Math.random() * 52,
        happiness: 90,
        adoptedAt: Date.now(),
      },
    ],
    lilyPads: sp.kind === "plant" ? Math.min(8, f.pond.lilyPads + 1) : f.pond.lilyPads,
  });

  const isNew = !g.progress.discoveredAquatic.includes(speciesId);
  if (isNew) {
    useGameStore.setState((s) => ({
      progress: { ...s.progress, discoveredAquatic: [...s.progress.discoveredAquatic, speciesId] },
    }));
    addXp(XP_REWARDS.fish);
    ui.toast(`New aquatic discovery: ${sp.name}!`, "achievement", `+${XP_REWARDS.fish} XP`);
    emitGameEvent("FISH_DISCOVERED", { id: speciesId }, `fish:${speciesId}`);
  } else {
    ui.toast(`${sp.name} splashed into the pond!`, "success");
  }
  playSfx("water");
  queueSave();
  return true;
}

export function feedPond(): boolean {
  const g = useGameStore.getState();
  const f = useFeatureStore.getState();
  const ui = useUIStore.getState();
  if (!f.pond.unlocked) return false;
  const usedFlakes = (g.inventory.materials.fish_flakes ?? 0) > 0;
  if (usedFlakes) g.removeItem("materials", "fish_flakes", 1);
  f.patchPond({
    lastFedAt: Date.now(),
    creatures: f.pond.creatures.map((c) => ({ ...c, happiness: Math.min(100, c.happiness + (usedFlakes ? 20 : 10)) })),
  });
  const rewardCoins = 8 + f.pond.creatures.length * 2;
  g.addCoins(rewardCoins);
  addXp(5);
  playSfx("water");
  ui.toast(
    usedFlakes ? "The fish loved the flakes!" : "Sprinkled soft petals in the pond!",
    "success",
    `+${rewardCoins} coins · +5 XP`
  );
  emitGameEvent("POND_FED", { id: "pond" });
  queueSave();
  return true;
}

export function buyPondDeco(decoId: string): boolean {
  const d = POND_DECOS.find((x) => x.id === decoId);
  const g = useGameStore.getState();
  const ui = useUIStore.getState();
  if (!d || g.inventory.pondDecos.includes(decoId)) return false;
  const coins = d.currency === "coins" ? d.price : 0;
  const petals = d.currency === "petals" ? d.price : 0;
  if (!g.spend(coins, petals)) {
    playSfx("error");
    ui.toast(`Not enough ${d.currency} for ${d.name}.`, "warn");
    return false;
  }
  useGameStore.setState((s) => ({
    inventory: { ...s.inventory, pondDecos: [...s.inventory.pondDecos, decoId] },
  }));
  playSfx("buy");
  ui.toast(`Placed ${d.name} by the pond!`, "success");
  queueSave();
  return true;
}
