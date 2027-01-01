import { create } from "zustand";
import { START_STATE } from "../game/data/config";
import { EMPTY_STATS, type Quest, type Stats } from "../game/data/quests";

export type InvCategory = "seeds" | "flowers" | "decorations" | "collectibles" | "consumables" | "bouquets" | "materials" | "furniture";
export type Rec = Record<string, number>;

export interface StoryQuestProgress {
  step: number;
  progress: number;
  completed: boolean;
  claimed: boolean;
}

export interface Player { name: string; level: number; xp: number; coins: number; petals: number }
export interface Inventory {
  seeds: Rec;
  flowers: Rec;
  decorations: Rec;
  collectibles: Rec;
  consumables: Rec;
  bouquets: Rec;
  materials: Rec;
  furniture: Rec;
  tools: string[];
  wardrobe: string[];
  petAccessories: string[];
  pondDecos: string[];
}
export interface JournalEntry { discoveredAt: number; harvested: number }
export interface Progress {
  dailyDate: string;
  daily: Quest[];
  achievements: Record<string, number>;
  journal: Record<string, JournalEntry>;
  unlockedAreas: string[];
  stats: Stats;
  tutorialDone: boolean;
  // Extended feature progress (safely defaulted when migrating v1 saves)
  discoveredHybrids: string[];
  claimedTreasures: string[];
  solvedPuzzles: string[];
  unlockedLocations: string[];
  discoveredAquatic: string[];
  completedPhotoChallenges: string[];
  completedOrders: string[];
  npcFriendship: Record<string, number>;
  storyQuests: Record<string, StoryQuestProgress>;
  unlockedStories: string[];
  letters: string[];
  wallpapersOwned: string[];
  flooringsOwned: string[];
}
export interface Settings {
  musicOn: boolean;
  sfxOn: boolean;
  musicVolume: number;
  sfxVolume: number;
  reducedMotion: boolean;
  showGrid: boolean;
}

export interface GameData { player: Player; inventory: Inventory; progress: Progress; settings: Settings }

export const defaultSettings = (): Settings => ({
  musicOn: true,
  sfxOn: true,
  musicVolume: 0.5,
  sfxVolume: 0.7,
  reducedMotion: typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  showGrid: false,
});

export const freshGameData = (settings?: Settings): GameData => ({
  player: { name: START_STATE.name, level: 1, xp: 0, coins: START_STATE.coins, petals: START_STATE.petals },
  inventory: {
    seeds: { ...START_STATE.seeds },
    flowers: {},
    decorations: {},
    collectibles: {},
    consumables: {},
    bouquets: {},
    materials: { golden_pollen: 1, fish_flakes: 2, pet_treat: 2 },
    furniture: { tea_table: 1, wood_chair: 1, potted_fern: 1 },
    tools: [],
    wardrobe: [],
    petAccessories: [],
    pondDecos: [],
  },
  progress: {
    dailyDate: "",
    daily: [],
    achievements: {},
    journal: {},
    unlockedAreas: ["meadow"],
    stats: { ...EMPTY_STATS },
    tutorialDone: false,
    discoveredHybrids: [],
    claimedTreasures: [],
    solvedPuzzles: [],
    unlockedLocations: ["mossy_arch"],
    discoveredAquatic: [],
    completedPhotoChallenges: [],
    completedOrders: [],
    npcFriendship: { grandma_rose: 1 },
    storyQuests: {},
    unlockedStories: [],
    letters: ["grandma_rose"],
    wallpapersOwned: ["cream_stripe"],
    flooringsOwned: ["oak"],
  },
  settings: settings ?? defaultSettings(),
});

interface GameActions {
  loadData: (d: GameData) => void;
  reset: () => void;
  addCoins: (n: number) => void;
  addPetals: (n: number) => void;
  spend: (coins: number, petals: number) => boolean;
  addItem: (cat: InvCategory, id: string, n?: number) => void;
  removeItem: (cat: InvCategory, id: string, n?: number) => boolean;
  patchSettings: (p: Partial<Settings>) => void;
  setName: (name: string) => void;
}

export const useGameStore = create<GameData & GameActions>((set, get) => ({
  ...freshGameData(),

  loadData: (d) => set({ player: d.player, inventory: d.inventory, progress: d.progress, settings: d.settings }),
  reset: () => set((s) => ({ ...freshGameData(s.settings) })),

  addCoins: (n) =>
    set((s) => ({
      player: { ...s.player, coins: s.player.coins + n },
      progress: n > 0 ? { ...s.progress, stats: { ...s.progress.stats, coinsEarned: s.progress.stats.coinsEarned + n } } : s.progress,
    })),
  addPetals: (n) => set((s) => ({ player: { ...s.player, petals: s.player.petals + n } })),
  spend: (coins, petals) => {
    const p = get().player;
    if (p.coins < coins || p.petals < petals) return false;
    set({ player: { ...p, coins: p.coins - coins, petals: p.petals - petals } });
    return true;
  },
  addItem: (cat, id, n = 1) =>
    set((s) => ({ inventory: { ...s.inventory, [cat]: { ...s.inventory[cat], [id]: (s.inventory[cat][id] ?? 0) + n } } })),
  removeItem: (cat, id, n = 1) => {
    const have = get().inventory[cat][id] ?? 0;
    if (have < n) return false;
    set((s) => {
      const next = { ...s.inventory[cat] };
      if (have - n <= 0) delete next[id]; else next[id] = have - n;
      return { inventory: { ...s.inventory, [cat]: next } };
    });
    return true;
  },
  patchSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
  setName: (name) => set((s) => ({ player: { ...s.player, name } })),
}));
