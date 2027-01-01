import type { Currency, Rarity } from "./flowers";

export interface DecoDef {
  id: string;
  name: string;
  description: string;
  rarity: Rarity;
  price: number;
  currency: Currency;
  unlockLevel: number;
  w: number;
  h: number;
}

export const DECORATIONS: DecoDef[] = [
  { id: "picket_fence", name: "Picket Fence", description: "A cute white fence piece to edge your beds.", rarity: "common", price: 15, currency: "coins", unlockLevel: 1, w: 1, h: 1 },
  { id: "flower_pot", name: "Flower Pot", description: "A terracotta pot overflowing with blooms.", rarity: "common", price: 25, currency: "coins", unlockLevel: 1, w: 1, h: 1 },
  { id: "sign", name: "Garden Sign", description: "A hand-painted wooden sign with a little heart.", rarity: "common", price: 30, currency: "coins", unlockLevel: 1, w: 1, h: 1 },
  { id: "lamp", name: "Garden Lamp", description: "Glows warmly as the clouds roll in.", rarity: "common", price: 45, currency: "coins", unlockLevel: 2, w: 1, h: 1 },
  { id: "bench", name: "Wooden Bench", description: "A cozy two-seater for watching butterflies.", rarity: "uncommon", price: 60, currency: "coins", unlockLevel: 2, w: 2, h: 1 },
  { id: "birdhouse", name: "Birdhouse", description: "A tiny home for tiny singers.", rarity: "uncommon", price: 80, currency: "coins", unlockLevel: 3, w: 1, h: 1 },
  { id: "fairy_lamp", name: "Fairy Lantern", description: "A glowing mushroom lantern full of sparkles.", rarity: "rare", price: 15, currency: "petals", unlockLevel: 4, w: 1, h: 1 },
  { id: "fountain", name: "Stone Fountain", description: "A burbling fountain. The centerpiece of any garden.", rarity: "rare", price: 250, currency: "coins", unlockLevel: 5, w: 2, h: 2 },
  { id: "crystal_fountain", name: "Crystal Fountain", description: "An exclusive fountain with shimmering crystals.", rarity: "epic", price: 40, currency: "petals", unlockLevel: 8, w: 2, h: 2 },
];
export const DECO_MAP: Record<string, DecoDef> = Object.fromEntries(DECORATIONS.map((d) => [d.id, d]));

export interface ToolDef {
  id: string;
  name: string;
  description: string;
  rarity: Rarity;
  price: number;
  currency: Currency;
  unlockLevel: number;
  kind: "upgrade" | "consumable";
  effects?: { waterReduction?: number; sellBonus?: number; butterflyBonus?: number };
}

export const TOOLS: ToolDef[] = [
  { id: "silver_can", name: "Silver Watering Can", description: "Each watering trims 30% off the remaining growth time.", rarity: "uncommon", price: 120, currency: "coins", unlockLevel: 2, kind: "upgrade", effects: { waterReduction: 0.3 } },
  { id: "golden_can", name: "Golden Watering Can", description: "Each watering trims 40% off the remaining growth time.", rarity: "epic", price: 25, currency: "petals", unlockLevel: 6, kind: "upgrade", effects: { waterReduction: 0.4 } },
  { id: "gloves", name: "Garden Gloves", description: "Gentle hands: +10% coins from every harvest.", rarity: "uncommon", price: 150, currency: "coins", unlockLevel: 3, kind: "upgrade", effects: { sellBonus: 0.1 } },
  { id: "net", name: "Butterfly Net", description: "Visiting butterflies leave +1 extra petal.", rarity: "rare", price: 90, currency: "coins", unlockLevel: 3, kind: "upgrade", effects: { butterflyBonus: 1 } },
  { id: "mystery_seed", name: "Mystery Seed Packet", description: "Contains a random seed. Rain and rainbows make rare seeds likelier!", rarity: "uncommon", price: 35, currency: "coins", unlockLevel: 2, kind: "consumable" },
  { id: "growth_tonic", name: "Growth Tonic", description: "Use it to trim 15% off the remaining time of every growing plant.", rarity: "uncommon", price: 30, currency: "coins", unlockLevel: 2, kind: "consumable" },
  { id: "rain_charm", name: "Rain Charm", description: "Summons a gentle rain shower for 90 seconds.", rarity: "rare", price: 4, currency: "petals", unlockLevel: 3, kind: "consumable" },
];
export const TOOL_MAP: Record<string, ToolDef> = Object.fromEntries(TOOLS.map((t) => [t.id, t]));

export interface CollectibleDef { id: string; name: string; description: string; rarity: Rarity }
export const COLLECTIBLES: CollectibleDef[] = [
  { id: "rainbow_scale", name: "Rainbow Wing Scale", description: "A shimmering scale left behind by a butterfly.", rarity: "rare" },
  { id: "dew_pearl", name: "Dew Pearl", description: "A perfect pearl of morning dew, somehow solid.", rarity: "epic" },
  { id: "golden_feather", name: "Golden Feather", description: "A tiny feather that glows faintly in the dark.", rarity: "legendary" },
];
export const COLLECTIBLE_MAP: Record<string, CollectibleDef> = Object.fromEntries(COLLECTIBLES.map((c) => [c.id, c]));

export const CONSUMABLE_IDS = TOOLS.filter((t) => t.kind === "consumable").map((t) => t.id);
