import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";
import { STORY_QUESTS } from "../game/data/worldFeatures";
import { playSfx } from "./audio";
import { trackEvent, checkAchievements } from "./quests";
import { trackStatOnly } from "./stats";
import { queueSave } from "./saving";

export type DomainEvent =
  | "FLOWER_PLANTED"
  | "FLOWER_WATERED"
  | "FLOWER_HARVESTED"
  | "FLOWER_DISCOVERED"
  | "BUTTERFLY_GREETED"
  | "HYBRID_DISCOVERED"
  | "PET_ADOPTED"
  | "BOUQUET_CRAFTED"
  | "TREASURE_FOUND"
  | "QUEST_COMPLETED"
  | "PHOTO_CAPTURED"
  | "AREA_UNLOCKED"
  | "GREENHOUSE_PLANTED"
  | "GREENHOUSE_HARVESTED"
  | "POND_FED"
  | "FISH_DISCOVERED"
  | "COTTAGE_DECORATED"
  | "NPC_TALKED";

export interface EventPayload {
  id?: string;
  count?: number;
  npcId?: string;
}

const processedKeys = new Set<string>();

/** Advance active story quests matching a specific event type. */
function advanceStoryQuests(event: DomainEvent, payload: EventPayload) {
  const stepEventMap: Partial<Record<DomainEvent, string>> = {
    FLOWER_PLANTED: "plant",
    FLOWER_WATERED: "water",
    FLOWER_HARVESTED: "harvest",
    HYBRID_DISCOVERED: "hybrid",
    BOUQUET_CRAFTED: "bouquet",
    PET_ADOPTED: "pet",
    PHOTO_CAPTURED: "photo",
    TREASURE_FOUND: "treasure",
    GREENHOUSE_PLANTED: "greenhouse",
    GREENHOUSE_HARVESTED: "greenhouse",
    FISH_DISCOVERED: "fish",
    NPC_TALKED: "talk",
  };
  const stepKind = stepEventMap[event];
  if (!stepKind) return;
  const n = payload.count ?? 1;
  const newlyReady: string[] = [];

  useGameStore.setState((s) => {
    const sq = { ...s.progress.storyQuests };
    let changed = false;
    for (const q of STORY_QUESTS) {
      const cur = sq[q.id] ?? { step: 0, progress: 0, completed: false, claimed: false };
      if (cur.completed || cur.claimed) continue;
      const stepDef = q.steps[cur.step];
      if (!stepDef || stepDef.event !== stepKind) continue;
      // For "talk" steps, require matching NPC id when specified
      if (stepKind === "talk" && payload.npcId && payload.npcId !== q.npcId) continue;
      const nextProgress = Math.min(stepDef.target, cur.progress + n);
      let nextStep = cur.step;
      let nextCompleted = false;
      let storedProgress = nextProgress;
      if (nextProgress >= stepDef.target) {
        if (cur.step + 1 >= q.steps.length) {
          nextCompleted = true;
          newlyReady.push(q.title);
        } else {
          nextStep = cur.step + 1;
          storedProgress = 0;
        }
      }
      sq[q.id] = { ...cur, step: nextStep, progress: storedProgress, completed: nextCompleted };
      changed = true;
    }
    return changed ? { progress: { ...s.progress, storyQuests: sq } } : {};
  });

  newlyReady.forEach((title) => {
    useUIStore.getState().toast(`Story quest ready: ${title}!`, "achievement", "Open your Storybook to claim the reward.");
    playSfx("quest");
  });
}

/**
 * Centralized event bus. Ensures stats, daily quests, story quests, and achievements
 * stay synchronized without duplicate rewards.
 */
export function emitGameEvent(event: DomainEvent, payload: EventPayload = {}, dedupeKey?: string) {
  if (dedupeKey) {
    if (processedKeys.has(dedupeKey)) return;
    processedKeys.add(dedupeKey);
  }
  const n = payload.count ?? 1;

  // Forward core events to existing quest tracker
  switch (event) {
    case "FLOWER_PLANTED":
      trackEvent("plant", n);
      break;
    case "FLOWER_WATERED":
      trackEvent("water", n);
      break;
    case "FLOWER_HARVESTED":
      trackEvent("harvest", n);
      break;
    case "FLOWER_DISCOVERED":
      trackEvent("discover", n);
      break;
    case "BUTTERFLY_GREETED":
      trackEvent("butterfly", n);
      break;
    case "HYBRID_DISCOVERED":
      trackStatOnly("hybridsDiscovered", n);
      trackEvent("discover", n);
      break;
    case "PET_ADOPTED":
      trackStatOnly("petsAdopted", n);
      break;
    case "BOUQUET_CRAFTED":
      trackStatOnly("bouquetsCrafted", n);
      break;
    case "TREASURE_FOUND":
      trackStatOnly("treasuresFound", n);
      break;
    case "PHOTO_CAPTURED":
      trackStatOnly("photosTaken", n);
      break;
    case "FISH_DISCOVERED":
      trackStatOnly("fishDiscovered", n);
      break;
    case "GREENHOUSE_PLANTED":
      trackEvent("plant", n);
      break;
    case "GREENHOUSE_HARVESTED":
      trackStatOnly("greenhouseHarvested", n);
      break;
    case "POND_FED":
      break;
    case "COTTAGE_DECORATED":
      trackStatOnly("cottageItemsPlaced", n);
      break;
    case "AREA_UNLOCKED":
    case "QUEST_COMPLETED":
    case "NPC_TALKED":
      break;
  }

  advanceStoryQuests(event, payload);
  checkAchievements();
  queueSave();
}
