export type QuestType = "plant" | "water" | "harvest" | "collect" | "discover" | "butterfly";

export interface Reward { coins: number; petals: number; xp: number }

export interface Quest {
  id: string;
  type: QuestType;
  title: string;
  target: number;
  progress: number;
  reward: Reward;
  claimed: boolean;
}

export interface QuestTemplate {
  type: QuestType;
  title: (n: number) => string;
  targets: number[];
  reward: (n: number) => Reward;
}

export const QUEST_TEMPLATES: Record<QuestType, QuestTemplate> = {
  plant: { type: "plant", title: (n) => `Plant ${n} seeds`, targets: [5, 5, 6], reward: (n) => ({ coins: n * 6, petals: 0, xp: 15 }) },
  water: { type: "water", title: (n) => `Water ${n} plants`, targets: [3, 3, 4], reward: (n) => ({ coins: n * 6, petals: 0, xp: 15 }) },
  harvest: { type: "harvest", title: (n) => `Harvest ${n} flowers`, targets: [5, 5, 6], reward: (n) => ({ coins: n * 8, petals: 1, xp: 15 }) },
  collect: { type: "collect", title: (n) => `Collect ${n} flowers`, targets: [10], reward: () => ({ coins: 90, petals: 2, xp: 15 }) },
  discover: { type: "discover", title: () => "Discover a new flower", targets: [1], reward: () => ({ coins: 40, petals: 3, xp: 15 }) },
  butterfly: { type: "butterfly", title: (n) => (n === 1 ? "Greet a butterfly" : `Greet ${n} butterflies`), targets: [1, 2], reward: (n) => ({ coins: 15, petals: n * 2, xp: 15 }) },
};

export interface AchState {
  stats: Stats;
  level: number;
  discovered: number;
  areas: number;
}

export interface Stats {
  planted: number;
  watered: number;
  harvested: number;
  butterflies: number;
  decorationsPlaced: number;
  coinsEarned: number;
  questsClaimed: number;
  hybridsDiscovered: number;
  petsAdopted: number;
  bouquetsCrafted: number;
  treasuresFound: number;
  photosTaken: number;
  fishDiscovered: number;
  greenhouseHarvested: number;
  storyQuestsCompleted: number;
  cottageItemsPlaced: number;
}

export const EMPTY_STATS: Stats = {
  planted: 0,
  watered: 0,
  harvested: 0,
  butterflies: 0,
  decorationsPlaced: 0,
  coinsEarned: 0,
  questsClaimed: 0,
  hybridsDiscovered: 0,
  petsAdopted: 0,
  bouquetsCrafted: 0,
  treasuresFound: 0,
  photosTaken: 0,
  fishDiscovered: 0,
  greenhouseHarvested: 0,
  storyQuestsCompleted: 0,
  cottageItemsPlaced: 0,
};

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  reward: { coins: number; petals: number };
  value: (s: AchState) => number;
  goal: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first_seed", title: "First Seed", description: "Plant your very first seed.", reward: { coins: 10, petals: 1 }, value: (s) => s.stats.planted, goal: 1 },
  { id: "green_thumb", title: "Green Thumb", description: "Plant 25 seeds.", reward: { coins: 50, petals: 2 }, value: (s) => s.stats.planted, goal: 25 },
  { id: "rain_dancer", title: "Helpful Hands", description: "Water plants 25 times.", reward: { coins: 40, petals: 2 }, value: (s) => s.stats.watered, goal: 25 },
  { id: "first_bloom", title: "First Bloom", description: "Harvest your first flower.", reward: { coins: 15, petals: 1 }, value: (s) => s.stats.harvested, goal: 1 },
  { id: "bouquet", title: "Bouquet Maker", description: "Harvest 50 flowers.", reward: { coins: 120, petals: 4 }, value: (s) => s.stats.harvested, goal: 50 },
  { id: "flower_farmer", title: "Flower Farmer", description: "Harvest 200 flowers.", reward: { coins: 400, petals: 10 }, value: (s) => s.stats.harvested, goal: 200 },
  { id: "curious", title: "Curious Botanist", description: "Discover 5 different flowers.", reward: { coins: 80, petals: 3 }, value: (s) => s.discovered, goal: 5 },
  { id: "collector", title: "Master Collector", description: "Discover 10 different flowers.", reward: { coins: 500, petals: 25 }, value: (s) => s.discovered, goal: 10 },
  { id: "butterfly_friend", title: "Butterfly Friend", description: "Greet 5 butterflies.", reward: { coins: 40, petals: 3 }, value: (s) => s.stats.butterflies, goal: 5 },
  { id: "butterfly_whisperer", title: "Butterfly Whisperer", description: "Greet 25 butterflies.", reward: { coins: 150, petals: 8 }, value: (s) => s.stats.butterflies, goal: 25 },
  { id: "decorator", title: "Cozy Decorator", description: "Place 5 decorations.", reward: { coins: 60, petals: 2 }, value: (s) => s.stats.decorationsPlaced, goal: 5 },
  { id: "explorer", title: "Garden Explorer", description: "Unlock a new garden area.", reward: { coins: 50, petals: 3 }, value: (s) => s.areas - 1, goal: 1 },
  { id: "landowner", title: "Landowner", description: "Unlock every garden area.", reward: { coins: 500, petals: 20 }, value: (s) => s.areas, goal: 5 },
  { id: "saver", title: "Pocketful of Coins", description: "Earn 1,000 coins in total.", reward: { coins: 100, petals: 5 }, value: (s) => s.stats.coinsEarned, goal: 1000 },
  { id: "level5", title: "Budding Gardener", description: "Reach level 5.", reward: { coins: 75, petals: 3 }, value: (s) => s.level, goal: 5 },
  { id: "level10", title: "Blooming Expert", description: "Reach level 10.", reward: { coins: 250, petals: 10 }, value: (s) => s.level, goal: 10 },
  // New feature achievements
  { id: "first_hybrid", title: "Petal Alchemist", description: "Discover your first hybrid flower.", reward: { coins: 60, petals: 4 }, value: (s) => s.stats.hybridsDiscovered, goal: 1 },
  { id: "hybrid_master", title: "Hybrid Botanist", description: "Discover 4 hybrid flowers.", reward: { coins: 200, petals: 12 }, value: (s) => s.stats.hybridsDiscovered, goal: 4 },
  { id: "first_pet", title: "Warm Paws", description: "Adopt your first garden companion.", reward: { coins: 40, petals: 3 }, value: (s) => s.stats.petsAdopted, goal: 1 },
  { id: "greenhouse_keeper", title: "Glasshouse Keeper", description: "Harvest 5 greenhouse plants.", reward: { coins: 120, petals: 8 }, value: (s) => s.stats.greenhouseHarvested, goal: 5 },
  { id: "cottage_stylist", title: "Cottage Stylist", description: "Place 4 pieces of furniture in your cottage.", reward: { coins: 80, petals: 4 }, value: (s) => s.stats.cottageItemsPlaced, goal: 4 },
  { id: "treasure_seeker", title: "Secret Seeker", description: "Open 3 hidden treasure chests.", reward: { coins: 150, petals: 10 }, value: (s) => s.stats.treasuresFound, goal: 3 },
  { id: "shutterbug", title: "Garden Shutterbug", description: "Capture 3 photographs for your scrapbook.", reward: { coins: 50, petals: 4 }, value: (s) => s.stats.photosTaken, goal: 3 },
  { id: "pond_friend", title: "Pond Naturalist", description: "Discover 4 aquatic creatures.", reward: { coins: 90, petals: 6 }, value: (s) => s.stats.fishDiscovered, goal: 4 },
  { id: "artisan_florist", title: "Artisan Florist", description: "Craft 3 flower bouquets.", reward: { coins: 100, petals: 6 }, value: (s) => s.stats.bouquetsCrafted, goal: 3 },
  { id: "story_friend", title: "Storybook Friend", description: "Complete a character story quest.", reward: { coins: 100, petals: 8 }, value: (s) => s.stats.storyQuestsCompleted, goal: 1 },
];
