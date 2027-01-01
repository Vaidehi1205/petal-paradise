import { ACHIEVEMENTS, QUEST_TEMPLATES, type Quest, type QuestType } from "../game/data/quests";
import { FLOWERS } from "../game/data/flowers";
import { AREAS } from "../game/data/map";
import { XP_REWARDS } from "../game/data/config";
import { hashString, mulberry32, todayKey } from "../game/utils/helpers";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";
import { playSfx } from "./audio";
import { addXp } from "./levels";
import { queueSave } from "./saving";

export type GameEvent = "plant" | "water" | "harvest" | "discover" | "butterfly";

/** Daily quests are generated deterministically from the real calendar date. */
export function generateDailyQuests(date: string): Quest[] {
  const rnd = mulberry32(hashString(date));
  const journal = useGameStore.getState().progress.journal;
  const allDiscovered = FLOWERS.every((f) => journal[f.id]);
  const mk = (type: QuestType): Quest => {
    const t = QUEST_TEMPLATES[type];
    const target = t.targets[Math.floor(rnd() * t.targets.length)];
    return { id: `${date}-${type}`, type, title: t.title(target), target, progress: 0, reward: t.reward(target), claimed: false };
  };
  const extras: QuestType[] = (["collect", "discover", "butterfly"] as QuestType[]).filter((t) => !(t === "discover" && allDiscovered));
  extras.sort(() => rnd() - 0.5);
  return [mk("plant"), mk("water"), mk("harvest"), ...extras.slice(0, 2).map(mk)];
}

export function ensureDailyQuests(force = false): boolean {
  const today = todayKey();
  const { progress } = useGameStore.getState();
  if (!force && progress.dailyDate === today && progress.daily.length > 0) return false;
  useGameStore.setState((s) => ({ progress: { ...s.progress, dailyDate: today, daily: generateDailyQuests(today) } }));
  if (progress.dailyDate) useUIStore.getState().toast("Fresh daily quests are on the board!", "info");
  return true;
}

export function trackEvent(event: GameEvent, n = 1) {
  const statKey = { plant: "planted", water: "watered", harvest: "harvested", butterfly: "butterflies", discover: null }[event] as
    | "planted" | "watered" | "harvested" | "butterflies" | null;
  const completed: string[] = [];
  useGameStore.setState((s) => {
    const stats = statKey ? { ...s.progress.stats, [statKey]: s.progress.stats[statKey] + n } : s.progress.stats;
    const daily = s.progress.daily.map((q) => {
      const matches = q.type === event || (event === "harvest" && q.type === "collect");
      if (!matches || q.claimed || q.progress >= q.target) return q;
      const progress = Math.min(q.target, q.progress + n);
      if (progress >= q.target) completed.push(q.title);
      return { ...q, progress };
    });
    return { progress: { ...s.progress, stats, daily } };
  });
  completed.forEach((title) => {
    useUIStore.getState().toast("Quest complete!", "achievement", `${title} — claim your reward on the Quest Board`);
    playSfx("quest");
  });
  checkAchievements();
}

export function claimQuest(id: string): boolean {
  const q = useGameStore.getState().progress.daily.find((x) => x.id === id);
  if (!q || q.claimed || q.progress < q.target) return false;
  // mark claimed first so a rewards can never be granted twice
  useGameStore.setState((s) => ({
    progress: {
      ...s.progress,
      daily: s.progress.daily.map((x) => (x.id === id ? { ...x, claimed: true } : x)),
      stats: { ...s.progress.stats, questsClaimed: s.progress.stats.questsClaimed + 1 },
    },
  }));
  const g = useGameStore.getState();
  if (q.reward.coins) g.addCoins(q.reward.coins);
  if (q.reward.petals) g.addPetals(q.reward.petals);
  addXp(Math.max(q.reward.xp, XP_REWARDS.quest));
  playSfx("quest");
  useUIStore.getState().toast("Reward claimed!", "success", `+${q.reward.coins} coins${q.reward.petals ? `, +${q.reward.petals} petals` : ""}, +${q.reward.xp} XP`);
  queueSave();
  return true;
}

export function checkAchievements() {
  const g = useGameStore.getState();
  const state = {
    stats: g.progress.stats,
    level: g.player.level,
    discovered: Object.keys(g.progress.journal).length,
    areas: g.progress.unlockedAreas.length,
  };
  const earned = ACHIEVEMENTS.filter((a) => !g.progress.achievements[a.id] && a.value(state) >= a.goal);
  if (!earned.length) return;
  const now = Date.now();
  useGameStore.setState((s) => ({
    progress: { ...s.progress, achievements: { ...s.progress.achievements, ...Object.fromEntries(earned.map((a) => [a.id, now])) } },
  }));
  earned.forEach((a) => {
    if (a.reward.coins) g.addCoins(a.reward.coins);
    if (a.reward.petals) g.addPetals(a.reward.petals);
    useUIStore.getState().toast(`Achievement: ${a.title}`, "achievement", `+${a.reward.coins} coins, +${a.reward.petals} petals`);
    playSfx("quest");
  });
  queueSave();
}

export const totalAreas = AREAS.length;
