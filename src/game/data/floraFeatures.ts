import type { Currency, Rarity } from "./flowers";

// ==================== FEATURE 1: FLOWER CROSSBREEDING ====================
export interface HybridRecipe {
  id: string;
  parentA: string;
  parentB: string;
  resultId: string;
  rarity: Rarity;
  durationSec: number;
  pollenCost: number;
  coinCost: number;
  hidden?: boolean;
  hint: string;
}

export const HYBRID_RECIPES: HybridRecipe[] = [
  {
    id: "r_peach_blossom",
    parentA: "daisy",
    parentB: "pink_tulip",
    resultId: "peach_blossom",
    rarity: "common",
    durationSec: 25,
    pollenCost: 0,
    coinCost: 5,
    hint: "Sun-kissed white petals blended with soft blush cups.",
  },
  {
    id: "r_dream_daisy",
    parentA: "daisy",
    parentB: "lavender",
    resultId: "dream_daisy",
    rarity: "uncommon",
    durationSec: 35,
    pollenCost: 0,
    coinCost: 8,
    hint: "A sleepy purple herb paired with a cheerful morning face.",
  },
  {
    id: "r_golden_star",
    parentA: "sunflower",
    parentB: "cosmos",
    resultId: "golden_star",
    rarity: "uncommon",
    durationSec: 45,
    pollenCost: 0,
    coinCost: 12,
    hint: "Giant golden sunlight meets dancing star-shaped petals.",
  },
  {
    id: "r_mystic_bloom",
    parentA: "lavender",
    parentB: "bluebell",
    resultId: "mystic_bloom",
    rarity: "rare",
    durationSec: 60,
    pollenCost: 1,
    coinCost: 15,
    hint: "Fragrant purple spikes crossed with fairy-chiming bells.",
  },
  {
    id: "r_amber_bell",
    parentA: "sunflower",
    parentB: "pink_tulip",
    resultId: "amber_bell",
    rarity: "rare",
    durationSec: 65,
    pollenCost: 1,
    coinCost: 20,
    hidden: true,
    hint: "Honey-bright rays curled softly inside a spring tulip cup.",
  },
  {
    id: "r_rose_whisper",
    parentA: "rose",
    parentB: "peach_blossom",
    resultId: "rose_whisper",
    rarity: "epic",
    durationSec: 85,
    pollenCost: 2,
    coinCost: 30,
    hidden: true,
    hint: "Pair a Storybook Rose with your very first hybrid blossom.",
  },
  {
    id: "r_aurora_orchid",
    parentA: "orchid",
    parentB: "mystic_bloom",
    resultId: "aurora_orchid",
    rarity: "epic",
    durationSec: 95,
    pollenCost: 2,
    coinCost: 40,
    hidden: true,
    hint: "Moonlit orchid silk infused with twilight Mystic Bloom.",
  },
  {
    id: "r_celestial_blossom",
    parentA: "moonflower",
    parentB: "cherry",
    resultId: "celestial_blossom",
    rarity: "legendary",
    durationSec: 120,
    pollenCost: 3,
    coinCost: 60,
    hidden: true,
    hint: "Where starlit Moonflower petals meet drifting Cherry Blossoms.",
  },
];

export const RECIPE_BY_ID: Record<string, HybridRecipe> = Object.fromEntries(HYBRID_RECIPES.map((r) => [r.id, r]));

export function findHybridRecipe(a: string, b: string): HybridRecipe | undefined {
  return HYBRID_RECIPES.find(
    (r) => (r.parentA === a && r.parentB === b) || (r.parentA === b && r.parentB === a)
  );
}

// ==================== CRAFTING MATERIALS ====================
export interface MaterialDef {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: Currency;
  color: string;
  icon: string;
}

export const MATERIALS: MaterialDef[] = [
  { id: "golden_pollen", name: "Golden Pollen", description: "Collected when harvesting flowers or bought here. Used in rare crossbreeding.", price: 15, currency: "coins", color: "#F4C84E", icon: "✨" },
  { id: "rich_fertilizer", name: "Organic Fertilizer", description: "Boosts greenhouse plant growth speed by 25% per application.", price: 20, currency: "coins", color: "#9C7B5C", icon: "🌿" },
  { id: "star_compost", name: "Starlight Compost", description: "Enriches greenhouse soil so rare plants flourish at +40% speed.", price: 5, currency: "petals", color: "#B79BDB", icon: "💫" },
  { id: "fish_flakes", name: "Pond Fish Flakes", description: "A sprinkle of sweet botanical flakes to delight fish and frogs.", price: 10, currency: "coins", color: "#E6A972", icon: "🫧" },
  { id: "pet_treat", name: "Berry Biscuit", description: "Crunchy strawberry treat that boosts pet happiness and friendship.", price: 12, currency: "coins", color: "#E99EB0", icon: "🍪" },
];
export const MATERIAL_MAP: Record<string, MaterialDef> = Object.fromEntries(MATERIALS.map((m) => [m.id, m]));

// ==================== FEATURE 3: GREENHOUSE ====================
export const GREENHOUSE_UNLOCK = {
  level: 2,
  costCoins: 180,
  costPetals: 0,
};

export const GREENHOUSE_BEDS = ["g0", "g1", "g2", "g3", "g4", "g5"] as const;

export const GREENHOUSE_TOOLS = [
  { id: "mist_sprayer", name: "Fine Mist Sprayer", desc: "Raises moisture by +18%", effect: { moisture: 18 }, cost: 0 },
  { id: "sun_lamp", name: "Warm Grow Lamp", desc: "Raises light by +20% and temp +2°C", effect: { light: 20, temp: 2 }, cost: 0 },
  { id: "vent_window", name: "Roof Vent Window", desc: "Cools temp -3°C and lowers moisture -12%", effect: { temp: -3, moisture: -12 }, cost: 0 },
  { id: "shade_cloth", name: "Linen Shade Cloth", desc: "Softens light -18% and cools -1°C", effect: { light: -18, temp: -1 }, cost: 0 },
];

// ==================== FEATURE 9: FLOWER WORKSHOP & BOUQUETS ====================
export interface BouquetRecipe {
  id: string;
  name: string;
  ingredients: { flowerId: string; qty: number }[];
  sellPrice: number;
  xp: number;
  petals: number;
  unlockLevel: number;
  rarity: Rarity;
  description: string;
  accent: string;
}

export const BOUQUET_RECIPES: BouquetRecipe[] = [
  {
    id: "spring_dreams",
    name: "Spring Dreams",
    ingredients: [
      { flowerId: "daisy", qty: 3 },
      { flowerId: "pink_tulip", qty: 2 },
    ],
    sellPrice: 85,
    xp: 18,
    petals: 1,
    unlockLevel: 1,
    rarity: "common",
    description: "A joyful hand-tied bunch of morning daisies and blush tulips.",
    accent: "#EDA3BC",
  },
  {
    id: "lavender_love",
    name: "Lavender Love",
    ingredients: [{ flowerId: "lavender", qty: 4 }],
    sellPrice: 105,
    xp: 20,
    petals: 1,
    unlockLevel: 1,
    rarity: "common",
    description: "Fragrant purple lavender spikes tied with satin ribbon.",
    accent: "#B79BDB",
  },
  {
    id: "golden_sunshine",
    name: "Golden Sunshine",
    ingredients: [
      { flowerId: "sunflower", qty: 3 },
      { flowerId: "cosmos", qty: 2 },
    ],
    sellPrice: 165,
    xp: 26,
    petals: 2,
    unlockLevel: 1,
    rarity: "uncommon",
    description: "Bright sunflowers radiating warmth alongside airy cosmos blooms.",
    accent: "#F4C84E",
  },
  {
    id: "mystic_wishes",
    name: "Mystic Wishes",
    ingredients: [
      { flowerId: "bluebell", qty: 2 },
      { flowerId: "lavender", qty: 2 },
    ],
    sellPrice: 195,
    xp: 30,
    petals: 3,
    unlockLevel: 2,
    rarity: "rare",
    description: "A dreamy twilight arrangement humming with quiet garden magic.",
    accent: "#7F9FDB",
  },
  {
    id: "peach_tea_party",
    name: "Peach Tea Party",
    ingredients: [
      { flowerId: "peach_blossom", qty: 2 },
      { flowerId: "daisy", qty: 2 },
    ],
    sellPrice: 210,
    xp: 34,
    petals: 3,
    unlockLevel: 2,
    rarity: "uncommon",
    description: "Sweet peach blossom sprigs crafted for cozy afternoon tea.",
    accent: "#F9C5A9",
  },
  {
    id: "storybook_romance",
    name: "Storybook Romance",
    ingredients: [
      { flowerId: "rose", qty: 2 },
      { flowerId: "pink_tulip", qty: 2 },
      { flowerId: "cosmos", qty: 1 },
    ],
    sellPrice: 320,
    xp: 42,
    petals: 5,
    unlockLevel: 4,
    rarity: "rare",
    description: "Velvety roses and blush petals straight from a fairy tale.",
    accent: "#D9627F",
  },
  {
    id: "starlight_sonata",
    name: "Starlight Sonata",
    ingredients: [
      { flowerId: "moonflower", qty: 1 },
      { flowerId: "star_lily", qty: 1 },
      { flowerId: "crystal_rose", qty: 1 },
    ],
    sellPrice: 1150,
    xp: 90,
    petals: 14,
    unlockLevel: 6,
    rarity: "legendary",
    description: "An heirloom conservatory bouquet that shimmers softly in moonlight.",
    accent: "#A492E8",
  },
];
export const BOUQUET_MAP: Record<string, BouquetRecipe> = Object.fromEntries(BOUQUET_RECIPES.map((b) => [b.id, b]));

export const WRAPPING_PAPERS = [
  { id: "kraft", name: "Kraft Paper", color: "#D9B996", edge: "#A6825E", cost: 0 },
  { id: "blush", name: "Blush Linen", color: "#F2CDD8", edge: "#C98FA0", cost: 0 },
  { id: "sage", name: "Sage Leaf", color: "#C8DEC1", edge: "#7A9E71", cost: 0 },
  { id: "lavender", name: "Lilac Tissue", color: "#E2D4F0", edge: "#9B80BA", cost: 0 },
  { id: "sky", name: "Cloud Blue", color: "#C4DCE6", edge: "#6D98A8", cost: 0 },
];

export const RIBBON_COLORS = [
  { id: "cream", name: "Cream Silk", color: "#F7E5BA" },
  { id: "rose", name: "Berry Rose", color: "#D96B8C" },
  { id: "gold", name: "Honey Gold", color: "#EAB948" },
  { id: "plum", name: "Twilight Plum", color: "#8567B0" },
  { id: "forest", name: "Moss Ribbon", color: "#64825F" },
];

export interface CustomerOrder {
  id: string;
  customer: string;
  emoji: string;
  bouquetId: string;
  bonusCoins: number;
  bonusPetals: number;
  note: string;
}

export const CUSTOMER_ORDERS: CustomerOrder[] = [
  { id: "ord_1", customer: "Baker Clara", emoji: "🧁", bouquetId: "spring_dreams", bonusCoins: 35, bonusPetals: 1, note: "For the pastry shop windowsill!" },
  { id: "ord_2", customer: "Postmaster Ned", emoji: "📮", bouquetId: "lavender_love", bonusCoins: 45, bonusPetals: 2, note: "A calming scent for the mail room." },
  { id: "ord_3", customer: "Painter Mae", emoji: "🎨", bouquetId: "golden_sunshine", bonusCoins: 65, bonusPetals: 2, note: "I want to paint these golden petals!" },
  { id: "ord_4", customer: "Librarian Iris", emoji: "📚", bouquetId: "mystic_wishes", bonusCoins: 85, bonusPetals: 3, note: "Perfect beside the fairy-tale shelf." },
  { id: "ord_5", customer: "Tea Master Lou", emoji: "🫖", bouquetId: "peach_tea_party", bonusCoins: 95, bonusPetals: 3, note: "Centerpiece for Sunday's tea club." },
];
