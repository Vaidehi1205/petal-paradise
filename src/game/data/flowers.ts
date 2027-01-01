export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary";
export type Currency = "coins" | "petals";
export type FlowerSource = "shop" | "hybrid" | "greenhouse" | "secret";

export const RARITY_META: Record<Rarity, { label: string; color: string; bg: string; discoveryPetals: number; weight: number }> = {
  common: { label: "Common", color: "#3f5a3c", bg: "#B9D5B1", discoveryPetals: 1, weight: 60 },
  uncommon: { label: "Uncommon", color: "#2f5361", bg: "#91B9C6", discoveryPetals: 2, weight: 25 },
  rare: { label: "Rare", color: "#58407a", bg: "#D8C6E9", discoveryPetals: 4, weight: 10 },
  epic: { label: "Epic", color: "#8a3a5a", bg: "#E9B8C7", discoveryPetals: 8, weight: 4 },
  legendary: { label: "Legendary", color: "#7a5a12", bg: "#F3DFAC", discoveryPetals: 15, weight: 1 },
};

export type FlowerStyle =
  | "daisy" | "tulip" | "sunflower" | "lavender" | "cosmos"
  | "bluebell" | "rose" | "orchid" | "moonflower" | "cherry";

export interface FlowerDef {
  id: string;
  name: string;
  rarity: Rarity;
  seedCost: number;
  currency: Currency;
  sellPrice: number;
  growSec: number;
  unlockLevel: number;
  style: FlowerStyle;
  petal: string;
  petalEdge: string;
  center: string;
  description: string;
  starter: boolean;
  source?: FlowerSource;
  greenhouseOnly?: boolean;
  idealTemp?: [number, number]; // °C
  idealMoisture?: [number, number]; // 0-100
  idealLight?: [number, number]; // 0-100
}

export const FLOWERS: FlowerDef[] = [
  { id: "daisy", name: "Daisy", rarity: "common", seedCost: 5, currency: "coins", sellPrice: 10, growSec: 30, unlockLevel: 1, style: "daisy", petal: "#FFFDF5", petalEdge: "#CBBF9E", center: "#F2C84B", starter: true, source: "shop",
    description: "A cheerful little flower that turns its face to the morning sun." },
  { id: "pink_tulip", name: "Pink Tulip", rarity: "common", seedCost: 6, currency: "coins", sellPrice: 12, growSec: 45, unlockLevel: 1, style: "tulip", petal: "#EDA3BC", petalEdge: "#B5607F", center: "#F3DFAC", starter: true, source: "shop",
    description: "Soft pink cups that hold a little drop of dew each dawn." },
  { id: "sunflower", name: "Sunflower", rarity: "common", seedCost: 7, currency: "coins", sellPrice: 15, growSec: 60, unlockLevel: 1, style: "sunflower", petal: "#F4C84E", petalEdge: "#C48F1E", center: "#7A4B2A", starter: true, source: "shop",
    description: "Tall and golden, it keeps the whole garden smiling." },
  { id: "lavender", name: "Lavender", rarity: "common", seedCost: 9, currency: "coins", sellPrice: 18, growSec: 75, unlockLevel: 1, style: "lavender", petal: "#B79BDB", petalEdge: "#7C5FA8", center: "#8C6FB8", starter: true, source: "shop",
    description: "Fragrant purple spikes that hum with sleepy bees." },
  { id: "cosmos", name: "Cosmos", rarity: "uncommon", seedCost: 15, currency: "coins", sellPrice: 30, growSec: 120, unlockLevel: 1, style: "cosmos", petal: "#E68DB2", petalEdge: "#B24F7C", center: "#F2C84B", starter: true, source: "shop",
    description: "Delicate star-shaped petals that dance in the slightest breeze." },
  { id: "bluebell", name: "Bluebell", rarity: "rare", seedCost: 20, currency: "coins", sellPrice: 45, growSec: 180, unlockLevel: 1, style: "bluebell", petal: "#7F9FDB", petalEdge: "#4D68A8", center: "#C9D6F5", starter: true, source: "shop",
    description: "Tiny blue bells said to ring softly when fairies pass by." },
  { id: "rose", name: "Storybook Rose", rarity: "rare", seedCost: 40, currency: "coins", sellPrice: 80, growSec: 240, unlockLevel: 4, style: "rose", petal: "#D9627F", petalEdge: "#9C3553", center: "#B7405E", starter: false, source: "shop",
    description: "A velvety rose straight out of a fairytale garden gate." },
  { id: "orchid", name: "Moon Orchid", rarity: "epic", seedCost: 15, currency: "petals", sellPrice: 140, growSec: 300, unlockLevel: 6, style: "orchid", petal: "#F3E6FA", petalEdge: "#A06DC2", center: "#C0488F", starter: false, source: "shop",
    description: "Pale as moonlight, with a secret magenta heart." },
  { id: "moonflower", name: "Moonflower", rarity: "epic", seedCost: 30, currency: "petals", sellPrice: 260, growSec: 420, unlockLevel: 8, style: "moonflower", petal: "#EDE7FF", petalEdge: "#9C92D6", center: "#FFF3B0", starter: false, source: "shop",
    idealTemp: [16, 22], idealMoisture: [55, 80], idealLight: [20, 50],
    description: "Opens its glowing petals to greet the stars." },
  { id: "cherry", name: "Cherry Blossom", rarity: "legendary", seedCost: 60, currency: "petals", sellPrice: 600, growSec: 600, unlockLevel: 10, style: "cherry", petal: "#F8CFDD", petalEdge: "#D17C9B", center: "#F2C84B", starter: false, source: "shop",
    description: "A legendary spray of blossoms that fills the air with drifting petals." },

  // --- Hybrid flowers discovered at the Breeding Station ---
  { id: "peach_blossom", name: "Peach Blossom", rarity: "common", seedCost: 14, currency: "coins", sellPrice: 40, growSec: 60, unlockLevel: 1, style: "cherry", petal: "#F9C5A9", petalEdge: "#CC7E62", center: "#F4C84E", starter: false, source: "hybrid",
    description: "Bred from Daisy and Pink Tulip. Warm apricot petals smell faintly of summer peaches." },
  { id: "dream_daisy", name: "Dream Daisy", rarity: "uncommon", seedCost: 22, currency: "coins", sellPrice: 65, growSec: 80, unlockLevel: 1, style: "daisy", petal: "#E8DAFA", petalEdge: "#9B81C7", center: "#F7DC88", starter: false, source: "hybrid",
    description: "Bred from Daisy and Lavender. Tuck one under your pillow for gentle dreams." },
  { id: "golden_star", name: "Golden Star", rarity: "uncommon", seedCost: 28, currency: "coins", sellPrice: 95, growSec: 110, unlockLevel: 1, style: "cosmos", petal: "#FCE079", petalEdge: "#C99220", center: "#FFF6D6", starter: false, source: "hybrid",
    description: "Bred from Sunflower and Cosmos. Bright star-shaped petals shimmer even on cloudy days." },
  { id: "mystic_bloom", name: "Mystic Bloom", rarity: "rare", seedCost: 42, currency: "coins", sellPrice: 155, growSec: 150, unlockLevel: 1, style: "bluebell", petal: "#A492E8", petalEdge: "#5B4A9E", center: "#E6E1FF", starter: false, source: "hybrid",
    description: "Bred from Lavender and Bluebell. Its chiming petals shimmer with twilight dust." },
  { id: "amber_bell", name: "Amber Bell", rarity: "rare", seedCost: 48, currency: "coins", sellPrice: 185, growSec: 165, unlockLevel: 1, style: "tulip", petal: "#F5B86E", petalEdge: "#B56F2A", center: "#FFF2C2", starter: false, source: "hybrid",
    description: "A hidden hybrid. Golden lantern-like cups that glow like honey in sunlight." },
  { id: "rose_whisper", name: "Rose Whisper", rarity: "epic", seedCost: 65, currency: "coins", sellPrice: 260, growSec: 210, unlockLevel: 1, style: "rose", petal: "#F0A8C8", petalEdge: "#A84E78", center: "#D9627F", starter: false, source: "hybrid",
    description: "A hidden hybrid. Pale velvet swirls carrying the sweet hush of a storybook garden." },
  { id: "aurora_orchid", name: "Aurora Orchid", rarity: "epic", seedCost: 22, currency: "petals", sellPrice: 340, growSec: 240, unlockLevel: 1, style: "orchid", petal: "#B6F0E4", petalEdge: "#5B9E9C", center: "#D89CE8", starter: false, source: "hybrid",
    description: "A hidden magical hybrid. Its petals ripple with seafoam and lavender light." },
  { id: "celestial_blossom", name: "Celestial Blossom", rarity: "legendary", seedCost: 40, currency: "petals", sellPrice: 680, growSec: 360, unlockLevel: 1, style: "moonflower", petal: "#FFF0FB", petalEdge: "#8C7BE0", center: "#F9D65C", starter: false, source: "hybrid",
    description: "A legendary secret hybrid born of moonlight and ancient blossoms." },

  // --- Greenhouse exclusive rare plants ---
  { id: "crystal_rose", name: "Crystal Rose", rarity: "rare", seedCost: 60, currency: "coins", sellPrice: 210, growSec: 180, unlockLevel: 1, style: "rose", petal: "#CFE9F7", petalEdge: "#5D8FAD", center: "#91CBE8", starter: false, source: "greenhouse", greenhouseOnly: true,
    idealTemp: [18, 24], idealMoisture: [50, 75], idealLight: [60, 90],
    description: "Delicate frost-blue petals that tinkle softly like glass chimes in the greenhouse." },
  { id: "star_lily", name: "Star Lily", rarity: "epic", seedCost: 18, currency: "petals", sellPrice: 350, growSec: 240, unlockLevel: 1, style: "cosmos", petal: "#F5EEFF", petalEdge: "#8A71CC", center: "#FFE57F", starter: false, source: "greenhouse", greenhouseOnly: true,
    idealTemp: [20, 26], idealMoisture: [60, 85], idealLight: [70, 95],
    description: "A luminous greenhouse lily whose six petals glow faintly after dusk." },
  { id: "golden_orchid", name: "Golden Orchid", rarity: "legendary", seedCost: 35, currency: "petals", sellPrice: 720, growSec: 320, unlockLevel: 1, style: "orchid", petal: "#FCE89D", petalEdge: "#C48C1D", center: "#E68A3E", starter: false, source: "greenhouse", greenhouseOnly: true,
    idealTemp: [22, 28], idealMoisture: [65, 90], idealLight: [55, 85],
    description: "Treasured by botanists everywhere. Thrives only in a warm, misty conservatory." },
];

export const SHOP_FLOWERS = FLOWERS.filter((f) => (f.source ?? "shop") === "shop");
export const HYBRID_FLOWERS = FLOWERS.filter((f) => f.source === "hybrid");
export const GREENHOUSE_FLOWERS = FLOWERS.filter((f) => f.greenhouseOnly || f.id === "moonflower");
export const FLOWER_MAP: Record<string, FlowerDef> = Object.fromEntries(FLOWERS.map((f) => [f.id, f]));
