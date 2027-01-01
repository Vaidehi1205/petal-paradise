import { FLOWER_MAP } from "../game/data/flowers";
import { XP_REWARDS } from "../game/data/config";
import { NPC_MAP, PHOTO_CHALLENGES, STORY_QUEST_MAP } from "../game/data/worldFeatures";
import { butterflies } from "../game/engine/world";
import { isRainbow } from "../game/systems/weather";
import { uid } from "../game/utils/helpers";
import { useGameStore } from "../store/gameStore";
import { useGardenStore } from "../store/gardenStore";
import { useFeatureStore, type PhotoMeta } from "../store/featureStore";
import { useUIStore } from "../store/uiStore";
import { playSfx } from "./audio";
import { addXp } from "./levels";
import { emitGameEvent } from "./events";
import { deletePhotoBlob, savePhotoBlob } from "./photoDb";
import { queueSave } from "./saving";

// ==================== FEATURE 7: PHOTOGRAPHY & SCRAPBOOK ====================

function evaluatePhotoChallenges(): string[] {
  const g = useGameStore.getState();
  const plants = Object.values(useGardenStore.getState().plants);
  const f = useFeatureStore.getState();
  const done = new Set(g.progress.completedPhotoChallenges);
  const completed: string[] = [];

  const varieties = new Set(plants.map((p) => p.flowerId));
  const hasButterfly = butterflies.some((b) => !b.collected);
  const hasHybrid = plants.some((p) => FLOWER_MAP[p.flowerId]?.source === "hybrid");
  const hasRainbow = isRainbow();
  const hasPetAndPond = f.pets.length > 0 && f.pond.unlocked;

  for (const ch of PHOTO_CHALLENGES) {
    if (done.has(ch.id)) continue;
    const match =
      (ch.checkKey === "three_varieties" && varieties.size >= 3) ||
      (ch.checkKey === "butterfly" && hasButterfly) ||
      (ch.checkKey === "hybrid" && hasHybrid) ||
      (ch.checkKey === "rainbow" && hasRainbow) ||
      (ch.checkKey === "pet_pond" && hasPetAndPond);
    if (match) completed.push(ch.id);
  }
  return completed;
}

export async function saveCapturedPhoto(
  dataUrl: string,
  caption: string,
  frameId: string,
  stickers: { emoji: string; x: number; y: number }[]
): Promise<PhotoMeta | null> {
  const ui = useUIStore.getState();
  const g = useGameStore.getState();
  const id = `ph_${uid()}`;
  const ok = await savePhotoBlob(id, dataUrl);
  if (!ok) {
    ui.toast("Couldn't save photo — browser storage may be blocked.", "warn");
    return null;
  }

  const newlyCompleted = evaluatePhotoChallenges();
  const meta: PhotoMeta = {
    id,
    caption: caption.trim().slice(0, 120) || "A sunny day in Petal Paradise",
    frameId,
    stickers: stickers.slice(0, 12),
    challengeId: newlyCompleted[0],
    tags: newlyCompleted,
    createdAt: Date.now(),
  };
  useFeatureStore.getState().addPhotoMeta(meta);
  addXp(XP_REWARDS.photo);
  playSfx("harvest");

  if (newlyCompleted.length > 0) {
    useGameStore.setState((s) => ({
      progress: {
        ...s.progress,
        completedPhotoChallenges: [...new Set([...s.progress.completedPhotoChallenges, ...newlyCompleted])],
      },
    }));
    newlyCompleted.forEach((cid) => {
      const ch = PHOTO_CHALLENGES.find((x) => x.id === cid)!;
      g.addCoins(ch.rewardCoins);
      g.addPetals(ch.rewardPetals);
      ui.toast(`Photo challenge complete: ${ch.title}!`, "achievement", `+${ch.rewardCoins} coins, +${ch.rewardPetals} petals`);
    });
  } else {
    ui.toast("Saved to your Scrapbook!", "success", `+${XP_REWARDS.photo} XP`);
  }
  emitGameEvent("PHOTO_CAPTURED", { id });
  queueSave();
  return meta;
}

export async function removePhoto(id: string) {
  useFeatureStore.getState().removePhotoMeta(id);
  await deletePhotoBlob(id);
  playSfx("click");
  queueSave();
}

// ==================== FEATURE 10: NPCS & STORY QUESTS ====================

export function talkToNpc(npcId: string): string {
  const npc = NPC_MAP[npcId];
  if (!npc) return "";
  const g = useGameStore.getState();
  const prevFriend = g.progress.npcFriendship[npcId] ?? 0;
  const nextFriend = Math.min(100, prevFriend + 8);
  const unlockStory = nextFriend >= 24 && !g.progress.unlockedStories.includes(npcId);
  const unlockLetter = nextFriend >= 16 && !g.progress.letters.includes(npcId);

  useGameStore.setState((s) => ({
    progress: {
      ...s.progress,
      npcFriendship: { ...s.progress.npcFriendship, [npcId]: nextFriend },
      unlockedStories: unlockStory ? [...s.progress.unlockedStories, npcId] : s.progress.unlockedStories,
      letters: unlockLetter ? [...s.progress.letters, npcId] : s.progress.letters,
    },
  }));
  playSfx("click");
  if (unlockLetter) {
    useUIStore.getState().toast(`New letter from ${npc.name}!`, "achievement", "Check the Letters tab in your Storybook.");
  }
  if (unlockStory) {
    useUIStore.getState().toast(`Unlocked ${npc.name}'s story!`, "achievement");
  }
  emitGameEvent("NPC_TALKED", { npcId });
  queueSave();
  return npc.dialogues[Math.floor(Math.random() * npc.dialogues.length)];
}

export function claimStoryQuest(questId: string): boolean {
  const q = STORY_QUEST_MAP[questId];
  const g = useGameStore.getState();
  const ui = useUIStore.getState();
  if (!q) return false;
  const prog = g.progress.storyQuests[questId];
  if (!prog || !prog.completed || prog.claimed) return false;

  // Mark claimed FIRST to prevent duplicate rewards
  useGameStore.setState((s) => ({
    progress: {
      ...s.progress,
      storyQuests: { ...s.progress.storyQuests, [questId]: { ...prog, claimed: true } },
      stats: { ...s.progress.stats, storyQuestsCompleted: s.progress.stats.storyQuestsCompleted + 1 },
      npcFriendship: { ...s.progress.npcFriendship, [q.npcId]: Math.min(100, (s.progress.npcFriendship[q.npcId] ?? 0) + 20) },
      unlockedStories: s.progress.unlockedStories.includes(q.npcId) ? s.progress.unlockedStories : [...s.progress.unlockedStories, q.npcId],
      letters: s.progress.letters.includes(q.npcId) ? s.progress.letters : [...s.progress.letters, q.npcId],
    },
  }));

  const store = useGameStore.getState();
  store.addCoins(q.reward.coins);
  store.addPetals(q.reward.petals);
  if (q.reward.seeds) Object.entries(q.reward.seeds).forEach(([id, n]) => store.addItem("seeds", id, n));
  if (q.reward.materials) Object.entries(q.reward.materials).forEach(([id, n]) => store.addItem("materials", id, n));
  addXp(q.reward.xp);
  playSfx("levelup");
  ui.toast(`Story quest complete: ${q.title}!`, "achievement", `+${q.reward.coins} coins, +${q.reward.petals} petals, +${q.reward.xp} XP`);
  emitGameEvent("QUEST_COMPLETED", { id: questId }, `story:${questId}`);
  queueSave();
  return true;
}
