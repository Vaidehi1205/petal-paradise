import { FLOWER_MAP } from "../data/flowers";
import { STAGE_AT, WATER_BASE_REDUCTION } from "../data/config";
import { TOOL_MAP } from "../data/items";
import { clamp } from "../utils/helpers";
import type { Plant } from "../../store/gardenStore";
import { useGameStore } from "../../store/gameStore";

/** Growth is purely timestamp based: it keeps advancing while the tab is closed. */
export function plantTotalMs(p: Plant) {
  return (FLOWER_MAP[p.flowerId]?.growSec ?? 60) * 1000;
}

export function plantProgress(p: Plant, now = Date.now()) {
  const elapsed = Math.max(0, now - p.plantedAt) + p.reducedMs;
  return clamp(elapsed / plantTotalMs(p), 0, 1);
}

export function stageFromProgress(progress: number) {
  if (progress >= STAGE_AT[3]) return 3;
  if (progress >= STAGE_AT[2]) return 2;
  if (progress >= STAGE_AT[1]) return 1;
  return 0;
}

export const plantStage = (p: Plant, now = Date.now()) => stageFromProgress(plantProgress(p, now));
export const isReady = (p: Plant, now = Date.now()) => plantProgress(p, now) >= 1;
export const remainingMs = (p: Plant, now = Date.now()) => (1 - plantProgress(p, now)) * plantTotalMs(p);

export function canBeWatered(p: Plant, now = Date.now()) {
  const stage = plantStage(p, now);
  return stage < 3 && p.wateredStage !== stage;
}

/** Best watering can the player owns. */
export function waterReduction() {
  const owned = useGameStore.getState().inventory.tools;
  return owned.reduce((best, id) => Math.max(best, TOOL_MAP[id]?.effects?.waterReduction ?? 0), WATER_BASE_REDUCTION);
}
export function sellBonus() {
  const owned = useGameStore.getState().inventory.tools;
  return owned.reduce((s, id) => s + (TOOL_MAP[id]?.effects?.sellBonus ?? 0), 0);
}
export function butterflyBonus() {
  const owned = useGameStore.getState().inventory.tools;
  return owned.reduce((s, id) => s + (TOOL_MAP[id]?.effects?.butterflyBonus ?? 0), 0);
}
