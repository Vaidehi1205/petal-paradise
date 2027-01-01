import {
  FLOORINGS,
  FURNITURE_MAP,
  PET_ACC_MAP,
  PET_SPECIES_MAP,
  WALLPAPERS,
  WARDROBE_MAP,
  type CottageRoomId,
  type PetSpecies,
} from "../game/data/worldFeatures";
import { clamp, uid } from "../game/utils/helpers";
import { useGameStore } from "../store/gameStore";
import { useFeatureStore, type PetData, type PlacedFurniture } from "../store/featureStore";
import { useUIStore } from "../store/uiStore";
import { playSfx } from "./audio";
import { addXp } from "./levels";
import { emitGameEvent } from "./events";
import { queueSave } from "./saving";

// ==================== FEATURE 2: PET ADOPTION & CARE ====================

export function adoptPet(species: PetSpecies, customName: string): boolean {
  const def = PET_SPECIES_MAP[species];
  const g = useGameStore.getState();
  const f = useFeatureStore.getState();
  const ui = useUIStore.getState();
  if (!def) return false;
  if (!g.spend(def.costCoins, def.costPetals)) {
    playSfx("error");
    ui.toast(`Need ${def.costCoins} coins to adopt a ${def.label}.`, "warn");
    return false;
  }
  const cleanName = customName.trim().slice(0, 18) || def.label;
  const pet: PetData = {
    id: uid(),
    species,
    name: cleanName,
    happiness: 90,
    friendship: 15,
    level: 1,
    hunger: 90,
    location: def.favoriteArea,
    x: 180 + Math.random() * 280,
    y: 220 + Math.random() * 180,
    accessories: [],
    lastInteractionAt: Date.now(),
    lastGiftAt: 0,
  };
  f.setPets([...f.pets, pet]);
  playSfx("levelup");
  addXp(15);
  ui.toast(`${cleanName} joined your garden!`, "achievement", `Look for your new ${def.label} strolling around the meadow.`);
  emitGameEvent("PET_ADOPTED", { id: pet.id });
  queueSave();
  return true;
}

export function feedPet(petId: string): boolean {
  const f = useFeatureStore.getState();
  const g = useGameStore.getState();
  const ui = useUIStore.getState();
  const pet = f.pets.find((p) => p.id === petId);
  if (!pet) return false;
  const useTreat = (g.inventory.materials.pet_treat ?? 0) > 0;
  if (useTreat) g.removeItem("materials", "pet_treat", 1);
  const nextHunger = clamp(pet.hunger + (useTreat ? 35 : 20), 0, 100);
  const nextHappy = clamp(pet.happiness + (useTreat ? 22 : 10), 0, 100);
  const gain = useTreat ? 12 : 5;
  let friend = pet.friendship + gain;
  let level = pet.level;
  if (friend >= 100 && level < 10) {
    friend -= 100;
    level += 1;
    ui.toast(`${pet.name} grew to Friendship Level ${level}!`, "achievement");
  }
  f.setPets(
    f.pets.map((p) =>
      p.id === petId
        ? { ...p, hunger: nextHunger, happiness: nextHappy, friendship: clamp(friend, 0, 100), level, lastInteractionAt: Date.now() }
        : p
    )
  );
  playSfx("harvest");
  addXp(4);
  ui.toast(
    useTreat ? `${pet.name} loved the Berry Biscuit!` : `${pet.name} enjoyed a garden snack!`,
    "success"
  );
  queueSave();
  return true;
}

export function petCompanion(petId: string): boolean {
  const f = useFeatureStore.getState();
  const g = useGameStore.getState();
  const ui = useUIStore.getState();
  const pet = f.pets.find((p) => p.id === petId);
  if (!pet) return false;
  const now = Date.now();
  const canGift = now - pet.lastGiftAt > 90_000;
  let nextGiftAt = pet.lastGiftAt;
  if (canGift) {
    nextGiftAt = now;
    const def = PET_SPECIES_MAP[pet.species];
    if (pet.species === "bunny") g.addCoins(12 + pet.level * 2);
    else if (pet.species === "kitten") g.addPetals(1);
    else if (pet.species === "hedgehog") g.addItem("materials", "golden_pollen", 1);
    else g.addItem("seeds", "daisy", 1);
    ui.toast(`${pet.name} ${def.giftText}`, "achievement");
  } else {
    ui.toast(`${pet.name} wiggles happily!`, "info");
  }
  const friend = pet.friendship + 6;
  const level = friend >= 100 && pet.level < 10 ? pet.level + 1 : pet.level;
  f.setPets(
    f.pets.map((p) =>
      p.id === petId
        ? {
            ...p,
            happiness: clamp(p.happiness + 12, 0, 100),
            friendship: friend >= 100 && pet.level < 10 ? friend - 100 : clamp(friend, 0, 100),
            level,
            lastInteractionAt: now,
            lastGiftAt: nextGiftAt,
          }
        : p
    )
  );
  playSfx("butterfly");
  queueSave();
  return true;
}

export function buyPetAccessory(accId: string): boolean {
  const acc = PET_ACC_MAP[accId];
  const g = useGameStore.getState();
  const ui = useUIStore.getState();
  if (!acc || g.inventory.petAccessories.includes(accId)) return false;
  const coins = acc.currency === "coins" ? acc.price : 0;
  const petals = acc.currency === "petals" ? acc.price : 0;
  if (!g.spend(coins, petals)) {
    playSfx("error");
    ui.toast(`Not enough ${acc.currency} for ${acc.name}.`, "warn");
    return false;
  }
  useGameStore.setState((s) => ({
    inventory: { ...s.inventory, petAccessories: [...s.inventory.petAccessories, accId] },
  }));
  playSfx("buy");
  ui.toast(`Bought ${acc.name}!`, "success");
  queueSave();
  return true;
}

export function togglePetAccessory(petId: string, accId: string): boolean {
  const f = useFeatureStore.getState();
  const g = useGameStore.getState();
  if (!g.inventory.petAccessories.includes(accId)) return false;
  f.setPets(
    f.pets.map((p) => {
      if (p.id !== petId) return p;
      const has = p.accessories.includes(accId);
      return { ...p, accessories: has ? p.accessories.filter((a) => a !== accId) : [accId] };
    })
  );
  playSfx("click");
  queueSave();
  return true;
}

// ==================== FEATURE 4: WARDROBE & AVATAR ====================

export function isWardrobeOwned(itemId: string): boolean {
  const item = WARDROBE_MAP[itemId];
  if (!item) return false;
  if (item.free) return true;
  return useGameStore.getState().inventory.wardrobe.includes(itemId);
}

export function buyOrEquipWardrobe(itemId: string): boolean {
  const item = WARDROBE_MAP[itemId];
  const g = useGameStore.getState();
  const f = useFeatureStore.getState();
  const ui = useUIStore.getState();
  if (!item) return false;
  if (!isWardrobeOwned(itemId)) {
    if (g.player.level < item.unlockLevel) {
      playSfx("error");
      ui.toast(`Unlocks at level ${item.unlockLevel}.`, "warn");
      return false;
    }
    const coins = item.currency === "coins" ? item.price : 0;
    const petals = item.currency === "petals" ? item.price : 0;
    if (!g.spend(coins, petals)) {
      playSfx("error");
      ui.toast(`Not enough ${item.currency} for ${item.name}.`, "warn");
      return false;
    }
    useGameStore.setState((s) => ({
      inventory: { ...s.inventory, wardrobe: [...s.inventory.wardrobe, itemId] },
    }));
    playSfx("buy");
    ui.toast(`Unlocked ${item.name}!`, "success");
  } else {
    playSfx("click");
  }
  f.patchAvatar({ [item.slot]: itemId });
  queueSave();
  return true;
}

// ==================== FEATURE 5: TINY COTTAGE DECORATION ====================
export const COTTAGE_COLS = 8;
export const COTTAGE_ROWS = 5;

export function buyFurniture(defId: string): boolean {
  const def = FURNITURE_MAP[defId];
  const g = useGameStore.getState();
  const ui = useUIStore.getState();
  if (!def) return false;
  const coins = def.currency === "coins" ? def.price : 0;
  const petals = def.currency === "petals" ? def.price : 0;
  if (!g.spend(coins, petals)) {
    playSfx("error");
    ui.toast(`Not enough ${def.currency} for ${def.name}.`, "warn");
    return false;
  }
  g.addItem("furniture", defId, 1);
  playSfx("buy");
  ui.toast(`Bought ${def.name}!`, "success");
  queueSave();
  return true;
}

export function canPlaceFurniture(
  room: CottageRoomId,
  defId: string,
  col: number,
  row: number,
  rotated: boolean,
  ignoreId?: string
): boolean {
  const def = FURNITURE_MAP[defId];
  if (!def) return false;
  const w = rotated && def.rotatable ? def.h : def.w;
  const h = rotated && def.rotatable ? def.w : def.h;
  if (col < 0 || row < 0 || col + w > COTTAGE_COLS || row + h > COTTAGE_ROWS) return false;
  const placed = useFeatureStore.getState().cottage.furniture.filter((p) => p.room === room && p.id !== ignoreId);
  for (const p of placed) {
    const pd = FURNITURE_MAP[p.defId];
    if (!pd) continue;
    const pw = p.rotated && pd.rotatable ? pd.h : pd.w;
    const ph = p.rotated && pd.rotatable ? pd.w : pd.h;
    const overlap = col < p.col + pw && col + w > p.col && row < p.row + ph && row + h > p.row;
    if (overlap) return false;
  }
  return true;
}

export function placeFurniture(room: CottageRoomId, defId: string, col: number, row: number, rotated: boolean): boolean {
  const g = useGameStore.getState();
  const f = useFeatureStore.getState();
  const ui = useUIStore.getState();
  if ((g.inventory.furniture[defId] ?? 0) < 1) {
    playSfx("error");
    ui.toast("Buy this item from the Furniture Shop first.", "warn");
    return false;
  }
  if (!canPlaceFurniture(room, defId, col, row, rotated)) {
    playSfx("error");
    ui.toast("That spot is occupied or doesn't fit.", "warn");
    return false;
  }
  if (!g.removeItem("furniture", defId, 1)) return false;
  const item: PlacedFurniture = { id: uid(), defId, room, col, row, rotated };
  f.patchCottage({ furniture: [...f.cottage.furniture, item] });
  playSfx("place");
  emitGameEvent("COTTAGE_DECORATED", { id: defId });
  queueSave();
  return true;
}

export function removeFurniture(id: string): boolean {
  const f = useFeatureStore.getState();
  const item = f.cottage.furniture.find((x) => x.id === id);
  if (!item) return false;
  f.patchCottage({ furniture: f.cottage.furniture.filter((x) => x.id !== id) });
  useGameStore.getState().addItem("furniture", item.defId, 1);
  playSfx("place");
  queueSave();
  return true;
}

export function moveFurniture(id: string, col: number, row: number): boolean {
  const f = useFeatureStore.getState();
  const item = f.cottage.furniture.find((x) => x.id === id);
  if (!item) return false;
  if (!canPlaceFurniture(item.room, item.defId, col, row, item.rotated, item.id)) return false;
  f.patchCottage({ furniture: f.cottage.furniture.map((x) => (x.id === id ? { ...x, col, row } : x)) });
  playSfx("place");
  queueSave();
  return true;
}

export function applyWallpaper(room: CottageRoomId, id: string): boolean {
  const wp = WALLPAPERS.find((w) => w.id === id);
  const g = useGameStore.getState();
  const f = useFeatureStore.getState();
  const ui = useUIStore.getState();
  if (!wp) return false;
  if (!g.progress.wallpapersOwned.includes(id)) {
    const coins = wp.currency === "coins" ? wp.price : 0;
    const petals = wp.currency === "petals" ? wp.price : 0;
    if (!g.spend(coins, petals)) {
      playSfx("error");
      ui.toast(`Not enough ${wp.currency} for ${wp.name}.`, "warn");
      return false;
    }
    useGameStore.setState((s) => ({
      progress: { ...s.progress, wallpapersOwned: [...s.progress.wallpapersOwned, id] },
    }));
  }
  f.patchCottage({ wallpapers: { ...f.cottage.wallpapers, [room]: id } });
  playSfx("click");
  queueSave();
  return true;
}

export function applyFlooring(room: CottageRoomId, id: string): boolean {
  const fl = FLOORINGS.find((x) => x.id === id);
  const g = useGameStore.getState();
  const f = useFeatureStore.getState();
  const ui = useUIStore.getState();
  if (!fl) return false;
  if (!g.progress.flooringsOwned.includes(id)) {
    const coins = fl.currency === "coins" ? fl.price : 0;
    const petals = fl.currency === "petals" ? fl.price : 0;
    if (!g.spend(coins, petals)) {
      playSfx("error");
      ui.toast(`Not enough ${fl.currency} for ${fl.name}.`, "warn");
      return false;
    }
    useGameStore.setState((s) => ({
      progress: { ...s.progress, flooringsOwned: [...s.progress.flooringsOwned, id] },
    }));
  }
  f.patchCottage({ floorings: { ...f.cottage.floorings, [room]: id } });
  playSfx("click");
  queueSave();
  return true;
}
