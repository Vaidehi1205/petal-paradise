import { useGameStore } from "../store/gameStore";
import type { Stats } from "../game/data/quests";

export function trackStatOnly(key: keyof Stats, n = 1) {
  useGameStore.setState((s) => ({ progress: { ...s.progress, stats: { ...s.progress.stats, [key]: s.progress.stats[key] + n } } }));
}
