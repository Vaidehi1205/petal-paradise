import { XP_CONFIG } from "../game/data/config";
import { FLOWERS } from "../game/data/flowers";
import { DECORATIONS, TOOLS } from "../game/data/items";
import { AREAS } from "../game/data/map";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";
import { playSfx } from "./audio";
import { checkAchievements } from "./quests";

/** Configurable XP curve: XP needed to advance from `level` to `level + 1`. */
export const xpForLevel = (level: number) => Math.round(XP_CONFIG.base * Math.pow(level, XP_CONFIG.exponent));

export function levelUnlocks(level: number): string[] {
  const out: string[] = [];
  FLOWERS.filter((f) => f.unlockLevel === level && level > 1).forEach((f) => out.push(`${f.name} seeds`));
  DECORATIONS.filter((d) => d.unlockLevel === level && level > 1).forEach((d) => out.push(d.name));
  TOOLS.filter((t) => t.unlockLevel === level && level > 1).forEach((t) => out.push(t.name));
  AREAS.filter((a) => a.unlockLevel === level && level > 1).forEach((a) => out.push(`${a.name} (can be unlocked)`));
  return out;
}

export function levelReward(level: number) {
  return { coins: 20 + level * 5, petals: level % 5 === 0 ? (level / 5) * 3 : 0 };
}

export function addXp(amount: number) {
  if (amount <= 0) return;
  const store = useGameStore.getState();
  let { level, xp } = store.player;
  xp += amount;
  const gained: number[] = [];
  while (level < XP_CONFIG.maxLevel && xp >= xpForLevel(level)) {
    xp -= xpForLevel(level);
    level += 1;
    gained.push(level);
  }
  if (level >= XP_CONFIG.maxLevel) xp = Math.min(xp, xpForLevel(level) - 1);
  useGameStore.setState((s) => ({ player: { ...s.player, level, xp } }));
  if (gained.length) {
    for (const l of gained) {
      const r = levelReward(l);
      store.addCoins(r.coins);
      if (r.petals) store.addPetals(r.petals);
      useUIStore.getState().pushLevelUp({ level: l, coins: r.coins, petals: r.petals, unlocks: levelUnlocks(l) });
    }
    playSfx("levelup");
    checkAchievements();
  }
}
