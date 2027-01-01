import type { Currency, Rarity } from "./flowers";

// ==================== FEATURE 2: PET ADOPTION & COMPANIONS ====================
export type PetSpecies = "bunny" | "kitten" | "hedgehog" | "puppy";

export interface PetSpeciesDef {
  species: PetSpecies;
  label: string;
  emoji: string;
  costCoins: number;
  costPetals: number;
  coat: string;
  accent: string;
  desc: string;
  giftText: string;
  favoriteArea: string;
}

export const PET_SPECIES: PetSpeciesDef[] = [
  { species: "bunny", label: "Meadow Bunny", emoji: "🐰", costCoins: 100, costPetals: 0, coat: "#F6EFE6", accent: "#E9B8C7", desc: "A floppy-eared hopper who loves napping near daisies.", giftText: "dug up a tiny shiny coin!", favoriteArea: "Meadow" },
  { species: "kitten", label: "Blossom Kitten", emoji: "🐱", costCoins: 140, costPetals: 0, coat: "#F4CFA6", accent: "#C98952", desc: "A gentle tabby who chases drifting petals all afternoon.", giftText: "brought you a soft pink petal!", favoriteArea: "Pathway" },
  { species: "hedgehog", label: "Garden Hedgehog", emoji: "🦔", costCoins: 180, costPetals: 0, coat: "#B89378", accent: "#7A5B44", desc: "A shy little friend who snuffles for golden pollen.", giftText: "found golden pollen under a leaf!", favoriteArea: "Herb Edge" },
  { species: "puppy", label: "Honey Puppy", emoji: "🐶", costCoins: 220, costPetals: 0, coat: "#EED0A2", accent: "#B28450", desc: "An eager golden pup who greets every visiting butterfly.", giftText: "unearthed a forgotten seed packet!", favoriteArea: "Pond Bank" },
];
export const PET_SPECIES_MAP: Record<PetSpecies, PetSpeciesDef> = Object.fromEntries(PET_SPECIES.map((p) => [p.species, p])) as Record<PetSpecies, PetSpeciesDef>;

export interface PetAccessoryDef {
  id: string;
  name: string;
  emoji: string;
  price: number;
  currency: Currency;
  color: string;
}

export const PET_ACCESSORIES: PetAccessoryDef[] = [
  { id: "flower_crown", name: "Daisy Crown", emoji: "🌼", price: 35, currency: "coins", color: "#F2C84B" },
  { id: "pink_bow", name: "Blush Ribbon Bow", emoji: "🎀", price: 30, currency: "coins", color: "#EDA3BC" },
  { id: "blue_scarf", name: "Sky Knit Scarf", emoji: "🧣", price: 45, currency: "coins", color: "#91B9C6" },
  { id: "leaf_hat", name: "Clover Sprout Hat", emoji: "🍀", price: 50, currency: "coins", color: "#89B87E" },
  { id: "bell_collar", name: "Golden Bell Collar", emoji: "🔔", price: 4, currency: "petals", color: "#EAB948" },
];
export const PET_ACC_MAP: Record<string, PetAccessoryDef> = Object.fromEntries(PET_ACCESSORIES.map((a) => [a.id, a]));

// ==================== FEATURE 4: GARDENER AVATAR & WARDROBE ====================
export type WardrobeSlot = "hairStyle" | "hairColor" | "outfit" | "apron" | "boots" | "hat" | "bag" | "accessory";

export interface WardrobeItem {
  id: string;
  slot: WardrobeSlot;
  name: string;
  color: string;
  accent?: string;
  price: number;
  currency: Currency;
  unlockLevel: number;
  free?: boolean;
}

export const WARDROBE_ITEMS: WardrobeItem[] = [
  // Hair styles
  { id: "hs_bob", slot: "hairStyle", name: "Sunny Bob", color: "#7C563C", price: 0, currency: "coins", unlockLevel: 1, free: true },
  { id: "hs_braid", slot: "hairStyle", name: "Side Braid", color: "#7C563C", price: 0, currency: "coins", unlockLevel: 1, free: true },
  { id: "hs_bun", slot: "hairStyle", name: "Garden Bun", color: "#7C563C", price: 40, currency: "coins", unlockLevel: 1 },
  { id: "hs_waves", slot: "hairStyle", name: "Breezy Waves", color: "#7C563C", price: 65, currency: "coins", unlockLevel: 2 },
  // Hair colors
  { id: "hc_chestnut", slot: "hairColor", name: "Chestnut", color: "#7C563C", price: 0, currency: "coins", unlockLevel: 1, free: true },
  { id: "hc_honey", slot: "hairColor", name: "Honey Blonde", color: "#D9A85B", price: 0, currency: "coins", unlockLevel: 1, free: true },
  { id: "hc_espresso", slot: "hairColor", name: "Espresso", color: "#3E2C24", price: 0, currency: "coins", unlockLevel: 1, free: true },
  { id: "hc_auburn", slot: "hairColor", name: "Autumn Auburn", color: "#A9553C", price: 30, currency: "coins", unlockLevel: 1 },
  { id: "hc_lavender", slot: "hairColor", name: "Pastel Lilac", color: "#A68AC9", price: 4, currency: "petals", unlockLevel: 2 },
  { id: "hc_rose", slot: "hairColor", name: "Petal Pink", color: "#DC91AC", price: 5, currency: "petals", unlockLevel: 3 },
  // Outfits / dresses
  { id: "out_sage", slot: "outfit", name: "Sage Tunic Dress", color: "#A8C99F", accent: "#FFF9F0", price: 0, currency: "coins", unlockLevel: 1, free: true },
  { id: "out_blush", slot: "outfit", name: "Blush Meadow Dress", color: "#E9B8C7", accent: "#FFF3D6", price: 60, currency: "coins", unlockLevel: 1 },
  { id: "out_sky", slot: "outfit", name: "Sky Overalls", color: "#91B9C6", accent: "#FFF9F0", price: 85, currency: "coins", unlockLevel: 2 },
  { id: "out_lavender", slot: "outfit", name: "Lavender Sundress", color: "#D8C6E9", accent: "#F3DFAC", price: 120, currency: "coins", unlockLevel: 3 },
  { id: "out_star", slot: "outfit", name: "Starlight Gown", color: "#6F78B8", accent: "#FFE57F", price: 10, currency: "petals", unlockLevel: 5 },
  // Aprons
  { id: "ap_cream", slot: "apron", name: "Linen Apron", color: "#F7EAD2", price: 0, currency: "coins", unlockLevel: 1, free: true },
  { id: "ap_daisy", slot: "apron", name: "Daisy Pocket Apron", color: "#FFFDF5", accent: "#F2C84B", price: 45, currency: "coins", unlockLevel: 1 },
  { id: "ap_berry", slot: "apron", name: "Berry Stripe Apron", color: "#D98BA0", price: 65, currency: "coins", unlockLevel: 2 },
  { id: "ap_none", slot: "apron", name: "No Apron", color: "transparent", price: 0, currency: "coins", unlockLevel: 1, free: true },
  // Boots
  { id: "bt_brown", slot: "boots", name: "Leather Boots", color: "#8C6244", price: 0, currency: "coins", unlockLevel: 1, free: true },
  { id: "bt_sage", slot: "boots", name: "Moss Rain Boots", color: "#6E9168", price: 40, currency: "coins", unlockLevel: 1 },
  { id: "bt_yellow", slot: "boots", name: "Sunny Wellies", color: "#EBBF4B", price: 55, currency: "coins", unlockLevel: 2 },
  { id: "bt_pink", slot: "boots", name: "Blush Boots", color: "#D992A7", price: 65, currency: "coins", unlockLevel: 2 },
  // Hats
  { id: "hat_none", slot: "hat", name: "Barehead", color: "transparent", price: 0, currency: "coins", unlockLevel: 1, free: true },
  { id: "hat_straw", slot: "hat", name: "Sun Straw Hat", color: "#E8C884", accent: "#D98BA0", price: 50, currency: "coins", unlockLevel: 1 },
  { id: "hat_beret", slot: "hat", name: "Sprout Beret", color: "#89B080", price: 75, currency: "coins", unlockLevel: 2 },
  { id: "hat_witch", slot: "hat", name: "Botanist Hat", color: "#8A71B0", accent: "#F3DFAC", price: 6, currency: "petals", unlockLevel: 4 },
  // Bags
  { id: "bag_none", slot: "bag", name: "No Bag", color: "transparent", price: 0, currency: "coins", unlockLevel: 1, free: true },
  { id: "bag_basket", slot: "bag", name: "Wicker Basket", color: "#C99F6D", price: 45, currency: "coins", unlockLevel: 1 },
  { id: "bag_satchel", slot: "bag", name: "Leather Satchel", color: "#A66E4E", price: 75, currency: "coins", unlockLevel: 2 },
  // Accessories
  { id: "acc_none", slot: "accessory", name: "None", color: "transparent", price: 0, currency: "coins", unlockLevel: 1, free: true },
  { id: "acc_glasses", slot: "accessory", name: "Round Glasses", color: "#B8862B", price: 35, currency: "coins", unlockLevel: 1 },
  { id: "acc_pin", slot: "accessory", name: "Blossom Hairpin", color: "#F2A8BF", price: 30, currency: "coins", unlockLevel: 1 },
  { id: "acc_scarf", slot: "accessory", name: "Buttercup Scarf", color: "#F4C84E", price: 40, currency: "coins", unlockLevel: 2 },
];
export const WARDROBE_MAP: Record<string, WardrobeItem> = Object.fromEntries(WARDROBE_ITEMS.map((i) => [i.id, i]));

export const DEFAULT_AVATAR = {
  hairStyle: "hs_bob",
  hairColor: "hc_chestnut",
  outfit: "out_sage",
  apron: "ap_cream",
  boots: "bt_brown",
  hat: "hat_straw",
  bag: "bag_none",
  accessory: "acc_none",
};

// ==================== FEATURE 5: TINY COTTAGE DECORATION ====================
export type CottageRoomId = "living" | "bedroom" | "kitchen" | "reading";

export const COTTAGE_ROOMS: { id: CottageRoomId; name: string; emoji: string; desc: string }[] = [
  { id: "living", name: "Living Room", emoji: "🛋️", desc: "A warm parlor for guests, rugs, and fresh bouquets." },
  { id: "bedroom", name: "Bedroom", emoji: "🛏️", desc: "A sunlit attic nook with quilt-soft comfort." },
  { id: "kitchen", name: "Kitchen", emoji: "🫖", desc: "Tea kettles, herb bundles, and honey pastries." },
  { id: "reading", name: "Reading Corner", emoji: "📚", desc: "Quiet shelves and lamp light for botanical tales." },
];

export const WALLPAPERS = [
  { id: "cream_stripe", name: "Cream Stripe", bg: "#FAF0DB", stripe: "#EFE0BE", price: 0, currency: "coins" as Currency },
  { id: "sage_botanical", name: "Sage Leaf", bg: "#DCEAD6", stripe: "#C6DEC0", price: 40, currency: "coins" as Currency },
  { id: "blush_petal", name: "Blush Petal", bg: "#F8E1E8", stripe: "#EFC8D5", price: 45, currency: "coins" as Currency },
  { id: "lavender_mist", name: "Lavender Mist", bg: "#EAE1F5", stripe: "#D8C8EC", price: 50, currency: "coins" as Currency },
  { id: "sky_gingham", name: "Sky Gingham", bg: "#DCECF2", stripe: "#C2DEE9", price: 4, currency: "petals" as Currency },
];

export const FLOORINGS = [
  { id: "oak", name: "Warm Oak", bg: "#CFA982", line: "#B38A62", price: 0, currency: "coins" as Currency },
  { id: "honey_pine", name: "Honey Pine", bg: "#E0BC8B", line: "#C29966", price: 35, currency: "coins" as Currency },
  { id: "terracotta", name: "Terracotta Tile", bg: "#D29B80", line: "#B0775E", price: 45, currency: "coins" as Currency },
  { id: "checker", name: "Cream Checker", bg: "#F0E5CC", line: "#D9C7A3", price: 55, currency: "coins" as Currency },
];

export interface FurnitureDef {
  id: string;
  name: string;
  emoji: string;
  category: string;
  w: number;
  h: number;
  price: number;
  currency: Currency;
  color: string;
  rotatable?: boolean;
  collection: string;
}

export const FURNITURE_CATALOG: FurnitureDef[] = [
  { id: "cozy_bed", name: "Quilt Bed", emoji: "🛏️", category: "Bedroom", w: 2, h: 2, price: 95, currency: "coins", color: "#E9B8C7", collection: "Storybook" },
  { id: "pastel_sofa", name: "Pastel Sofa", emoji: "🛋️", category: "Living", w: 2, h: 1, price: 85, currency: "coins", color: "#B9D5B1", rotatable: true, collection: "Storybook" },
  { id: "tea_table", name: "Oak Tea Table", emoji: "🪵", category: "Tables", w: 2, h: 1, price: 55, currency: "coins", color: "#C99F76", rotatable: true, collection: "Cottage" },
  { id: "wood_chair", name: "Wicker Chair", emoji: "🪑", category: "Seating", w: 1, h: 1, price: 30, currency: "coins", color: "#C8A070", rotatable: true, collection: "Cottage" },
  { id: "bookshelf", name: "Botany Shelf", emoji: "📚", category: "Study", w: 2, h: 1, price: 70, currency: "coins", color: "#B78D70", collection: "Scholar" },
  { id: "woven_rug", name: "Floral Rug", emoji: "🧶", category: "Decor", w: 2, h: 2, price: 45, currency: "coins", color: "#D8C6E9", collection: "Storybook" },
  { id: "floor_lamp", name: "Glow Lamp", emoji: "💡", category: "Lighting", w: 1, h: 1, price: 35, currency: "coins", color: "#F3DFAC", collection: "Cottage" },
  { id: "lace_curtain", name: "Lace Curtains", emoji: "🪟", category: "Wall", w: 1, h: 1, price: 40, currency: "coins", color: "#FFF3E0", collection: "Storybook" },
  { id: "potted_fern", name: "Potted Fern", emoji: "🪴", category: "Plants", w: 1, h: 1, price: 28, currency: "coins", color: "#8FB884", collection: "Botanical" },
  { id: "wall_wreath", name: "Petal Wreath", emoji: "🌸", category: "Wall", w: 1, h: 1, price: 32, currency: "coins", color: "#E9B8C7", collection: "Botanical" },
  { id: "tea_counter", name: "Tea Counter", emoji: "🫖", category: "Kitchen", w: 2, h: 1, price: 80, currency: "coins", color: "#DFC3A0", collection: "Cottage" },
  { id: "reading_lamp", name: "Fairy Globe Lamp", emoji: "🔮", category: "Lighting", w: 1, h: 1, price: 5, currency: "petals", color: "#C9B8E9", collection: "Enchanted" },
];
export const FURNITURE_MAP: Record<string, FurnitureDef> = Object.fromEntries(FURNITURE_CATALOG.map((f) => [f.id, f]));

// ==================== FEATURE 6: SECRET GARDEN EXPLORATION ====================
export interface ExploreZone {
  id: string;
  name: string;
  emoji: string;
  desc: string;
  unlockLevel: number;
  clue: string;
  puzzleType: "symbols" | "colors" | "hidden" | "statues" | "riddle";
  puzzleTitle: string;
  puzzlePrompt: string;
  puzzleData: any;
  treasureId: string;
  reward: { coins: number; petals: number; seeds?: Record<string, number>; materials?: Record<string, number>; furniture?: string };
}

export const EXPLORE_ZONES: ExploreZone[] = [
  {
    id: "mossy_arch",
    name: "Mossy Stone Arch",
    emoji: "🌿",
    desc: "Ivy parts slightly behind the starter fence, hiding a carved doorway.",
    unlockLevel: 1,
    clue: "Match the three woodland flower symbols in pairs to wake the ivy lock.",
    puzzleType: "symbols",
    puzzleTitle: "Ivy Symbol Match",
    puzzlePrompt: "Tap matching flower pairs to open the Mossy Arch!",
    puzzleData: { symbols: ["🌼", "🌷", "🌻", "🌼", "🌷", "🌻"] },
    treasureId: "chest_mossy",
    reward: { coins: 75, petals: 3, seeds: { cosmos: 2 }, materials: { golden_pollen: 2 } },
  },
  {
    id: "rainbow_hollow",
    name: "Rainbow Hollow",
    emoji: "🌈",
    desc: "A sunlit clearing where color-chimes hum in a secret order.",
    unlockLevel: 2,
    clue: "Follow the chime sequence: Blush → Cream → Sage → Sky.",
    puzzleType: "colors",
    puzzleTitle: "Petal Chime Sequence",
    puzzlePrompt: "Tap the petal stones in order: Blush, Cream, Sage, Sky!",
    puzzleData: { sequence: ["blush", "cream", "sage", "sky"] },
    treasureId: "chest_rainbow",
    reward: { coins: 110, petals: 5, seeds: { bluebell: 2 }, furniture: "reading_lamp" },
  },
  {
    id: "whisper_grove",
    name: "Whispering Grove",
    emoji: "🦉",
    desc: "Tall birch trees conceal three gleaming keepsakes tucked in the bark.",
    unlockLevel: 3,
    clue: "Look carefully among the leaves for 3 hidden golden keys.",
    puzzleType: "hidden",
    puzzleTitle: "Find the Hidden Keys",
    puzzlePrompt: "Find all 3 hidden golden keys in the mossy grove!",
    puzzleData: { targets: 3 },
    treasureId: "chest_grove",
    reward: { coins: 140, petals: 6, seeds: { rose: 1 }, materials: { rich_fertilizer: 3 } },
  },
  {
    id: "starlight_ruins",
    name: "Starlight Ruins",
    emoji: "🗿",
    desc: "Three garden statues guard a pedestal etched with dawn-to-night symbols.",
    unlockLevel: 4,
    clue: "Arrange the statues from morning to night: Sun → Flower → Moon.",
    puzzleType: "statues",
    puzzleTitle: "Statue Alignment",
    puzzlePrompt: "Cycle each statue until they read: Sun → Flower → Moon.",
    puzzleData: { target: ["sun", "flower", "moon"] },
    treasureId: "chest_ruins",
    reward: { coins: 220, petals: 10, seeds: { crystal_rose: 1 }, materials: { star_compost: 2 } },
  },
  {
    id: "fairy_well",
    name: "Ancient Fairy Well",
    emoji: "✨",
    desc: "A mossy wishing well engraved with a classic gardener's riddle.",
    unlockLevel: 5,
    clue: "It falls from the sky, waters every bed, and wakes a rainbow when it rests.",
    puzzleType: "riddle",
    puzzleTitle: "Riddle of the Well",
    puzzlePrompt: "I have no watering can, yet I drink the clouds and help every seed wake. What am I?",
    puzzleData: { options: ["Rain", "Pebble", "Fence", "Basket"], answer: "Rain" },
    treasureId: "chest_well",
    reward: { coins: 300, petals: 15, seeds: { star_lily: 1 }, materials: { golden_pollen: 4 } },
  },
];

// ==================== FEATURE 7: PHOTOGRAPHY & SCRAPBOOK ====================
export const PHOTO_FRAMES = [
  { id: "polaroid", name: "Classic Polaroid", border: "#FFF9F0", accent: "#536B50" },
  { id: "blush_lace", name: "Blush Lace", border: "#F6DCE4", accent: "#B5607F" },
  { id: "pressed_sage", name: "Pressed Sage", border: "#DCEAD6", accent: "#536B50" },
  { id: "gilded", name: "Golden Keepsake", border: "#F7E7B8", accent: "#9E7820" },
  { id: "lavender", name: "Violet Postcard", border: "#E8DCF5", accent: "#6C5296" },
];

export const PHOTO_STICKERS = ["🌸", "🦋", "🌼", "✨", "🌿", "🎀", "🐝", "🌈", "💖", "🍃"];

export interface PhotoChallenge {
  id: string;
  title: string;
  desc: string;
  rewardCoins: number;
  rewardPetals: number;
  checkKey: "three_varieties" | "butterfly" | "hybrid" | "rainbow" | "pet_pond";
}

export const PHOTO_CHALLENGES: PhotoChallenge[] = [
  { id: "ph_three", title: "Garden Trio", desc: "Photograph 3 different flower varieties growing in the garden.", rewardCoins: 45, rewardPetals: 2, checkKey: "three_varieties" },
  { id: "ph_butterfly", title: "Winged Visitor", desc: "Capture a butterfly fluttering across the garden.", rewardCoins: 55, rewardPetals: 3, checkKey: "butterfly" },
  { id: "ph_hybrid", title: "Hybrid Portrait", desc: "Photograph a rare hybrid flower.", rewardCoins: 75, rewardPetals: 4, checkKey: "hybrid" },
  { id: "ph_rainbow", title: "After the Rain", desc: "Capture a rainbow glowing over the garden.", rewardCoins: 100, rewardPetals: 6, checkKey: "rainbow" },
  { id: "ph_pet_pond", title: "By the Water", desc: "Photograph a pet while the pond is unlocked.", rewardCoins: 80, rewardPetals: 5, checkKey: "pet_pond" },
];

// ==================== FEATURE 8: MINI POND ====================
export const POND_UNLOCK = { level: 1, costCoins: 120, costPetals: 0 };

export interface AquaticSpecies {
  id: string;
  name: string;
  kind: "fish" | "frog" | "plant" | "insect";
  emoji: string;
  color: string;
  accent: string;
  rarity: Rarity;
  costCoins: number;
  costPetals: number;
  desc: string;
}

export const AQUATIC_SPECIES: AquaticSpecies[] = [
  { id: "goldfish", name: "Sunny Goldfish", kind: "fish", emoji: "🐠", color: "#F49D4E", accent: "#FFF3C4", rarity: "common", costCoins: 40, costPetals: 0, desc: "A bright orange friend who circles the lily pads happily." },
  { id: "blue_fish", name: "Sky Bluefish", kind: "fish", emoji: "🐟", color: "#76B4D6", accent: "#CFE9F7", rarity: "common", costCoins: 45, costPetals: 0, desc: "Glides like a reflection of the afternoon clouds." },
  { id: "koi", name: "Calico Koi", kind: "fish", emoji: "🎏", color: "#FFF6EB", accent: "#E06D53", rarity: "rare", costCoins: 120, costPetals: 2, desc: "Graceful white-and-coral swimmer prized in storybook ponds." },
  { id: "frog", name: "Clover Frog", kind: "frog", emoji: "🐸", color: "#7FB069", accent: "#E9F5D8", rarity: "uncommon", costCoins: 65, costPetals: 0, desc: "Hops cheerfully from lily pad to lily pad after rain." },
  { id: "water_lily", name: "Blush Water Lily", kind: "plant", emoji: "🪷", color: "#F2B6CA", accent: "#77A36B", rarity: "uncommon", costCoins: 50, costPetals: 0, desc: "A floating pink blossom anchored by round emerald pads." },
  { id: "dragonfly", name: "Teal Dragonfly", kind: "insect", emoji: "🪰", color: "#76C7C0", accent: "#D2F4F0", rarity: "rare", costCoins: 90, costPetals: 1, desc: "Darts over the ripples with iridescent gossamer wings." },
];
export const AQUATIC_MAP: Record<string, AquaticSpecies> = Object.fromEntries(AQUATIC_SPECIES.map((a) => [a.id, a]));

export const POND_DECOS = [
  { id: "moss_lantern", name: "Moss Stone Lantern", emoji: "🏮", price: 55, currency: "coins" as Currency },
  { id: "pebble_bridge", name: "Stepping Stones", emoji: "🪨", price: 40, currency: "coins" as Currency },
  { id: "reed_cluster", name: "Whispering Reeds", emoji: "🌾", price: 30, currency: "coins" as Currency },
  { id: "pond_fountain", name: "Bamboo Spout", emoji: "🎋", price: 75, currency: "coins" as Currency },
];

// ==================== FEATURE 10: NPC CHARACTERS & STORY QUESTS ====================
export interface NPCDef {
  id: string;
  name: string;
  role: string;
  emoji: string;
  location: string;
  accent: string;
  greeting: string;
  dialogues: string[];
  storyTitle: string;
  storyBody: string;
  letterTitle: string;
  letterBody: string;
}

export const NPCS: NPCDef[] = [
  {
    id: "grandma_rose",
    name: "Grandma Rose",
    role: "Gardening Mentor",
    emoji: "👵",
    location: "Starter Meadow",
    accent: "#E9B8C7",
    greeting: "Oh, how lovely to see the old soil waking up again!",
    dialogues: [
      "Watering once each growth stage saves precious time—listen to the soil!",
      "Crossbreeding two cheerful blooms at the Breeding Station can reveal hidden family heirlooms.",
      "Every petal you save tells a story in your Journal.",
    ],
    storyTitle: "The Tea House Meadow",
    storyBody: "Years ago, this meadow held the village's favorite tea parties. Each guest planted one daisy before heading home, promising to return when spring came back around.",
    letterTitle: "A Recipe Note from Grandma Rose",
    letterBody: "Dearest Gardener,\n\nI tucked my brass trowel in the potting shed for you. Try pairing Daisy and Pink Tulip when you feel curious—you'll smell summer peaches in no time!\n\nWith love,\nGrandma Rose",
  },
  {
    id: "lily",
    name: "Lily",
    role: "Friendly Florist",
    emoji: "👩‍🌾",
    location: "Flower Workshop",
    accent: "#F3DFAC",
    greeting: "Fresh ribbons are pressed and ready—let's tie a bouquet!",
    dialogues: [
      "Harvested flowers sell for even more when arranged into bouquets!",
      "Lavender Love is our town's favorite gift for sleepy afternoons.",
      "Check the customer orders board when you want extra petals.",
    ],
    storyTitle: "Lily's First Ribbon",
    storyBody: "Lily learned to tie silk bows from her aunt's hat shop, wrapping stray dandelions until she had saved enough coins to open the Petal Paradise Flower Workshop.",
    letterTitle: "Thank You Card from Lily",
    letterBody: "Hello friend!\n\nEveryone in the square can't stop admiring your blooms. Drop by the Workshop anytime for a cup of chamomile and fresh kraft paper.\n\n— Lily",
  },
  {
    id: "pip",
    name: "Pip",
    role: "Little Garden Fairy",
    emoji: "🧚",
    location: "Greenhouse & Pond",
    accent: "#D8C6E9",
    greeting: "Tinkle-tinkle! The glasshouse smells like starlight today!",
    dialogues: [
      "Moonflowers and Star Lilies LOVE gentle mist and warm sunshine.",
      "If a rainbow appears after rain, hurry and snap a photo!",
      "Bluebells ring softest right before dawn.",
    ],
    storyTitle: "The Lantern Keeper",
    storyBody: "Pip used to live inside a hollow oak until your very first flower bloomed. Drawn by its warmth, Pip promised to watch over the Greenhouse dew and count dragonflies by the pond.",
    letterTitle: "Sparkle Scroll from Pip",
    letterBody: "Tiny friend,\n\nCheck the Starlight Ruins whenever you're brave! Sun, Flower, then Moon—don't tell the frogs I told you!\n\n*sprinkles stardust*\nPip",
  },
  {
    id: "oliver",
    name: "Oliver",
    role: "Travelling Seed Merchant",
    emoji: "🧳",
    location: "Garden Gate",
    accent: "#91B9C6",
    greeting: "Good day! My satchel smells of lavender hills and distant islands.",
    dialogues: [
      "A Mystery Seed Packet grows luckier during rain and rainbows.",
      "Don't forget to adopt a companion—pets find the most curious little keepsakes!",
      "Your cottage looks positively cozy from the lane.",
    ],
    storyTitle: "Seeds Across the Sea",
    storyBody: "Oliver travels by bicycle across four valleys, trading rare cuttings for freshly baked berry biscuits and good garden stories.",
    letterTitle: "Postcard from Oliver",
    letterBody: "Greetings from Clover Valley!\n\nJust found a shimmering Crystal Rose seed tucked between two botanical books. Keep your Greenhouse warm for rare arrivals!\n\nCheerio,\nOliver",
  },
  {
    id: "theo",
    name: "Theo",
    role: "Treasure Hunter",
    emoji: "🧭",
    location: "Secret Garden Path",
    accent: "#B9D5B1",
    greeting: "Compass steady? There are secrets sleeping beneath that ivy!",
    dialogues: [
      "Every hidden chest stays open once claimed, so explore them all!",
      "Try tapping the Mossy Stone Arch when you're ready for your first puzzle.",
      "My map shows at least five forgotten garden alcoves waiting for you.",
    ],
    storyTitle: "The Mapmaker's Promise",
    storyBody: "Theo's grandfather drew the original map of Petal Paradise before ivy claimed the outer fences. Together, you're piecing every forgotten corner back into the light.",
    letterTitle: "Field Note from Theo",
    letterBody: "Partner!\n\nMy compass spun wild near the Rainbow Hollow yesterday. Blush, Cream, Sage, Sky—remember that melody!\n\nHappy exploring,\nTheo",
  },
];
export const NPC_MAP: Record<string, NPCDef> = Object.fromEntries(NPCS.map((n) => [n.id, n]));

export interface StoryStep {
  id: string;
  label: string;
  event: "plant" | "water" | "harvest" | "hybrid" | "bouquet" | "pet" | "photo" | "treasure" | "greenhouse" | "fish" | "talk";
  target: number;
}

export interface StoryQuestDef {
  id: string;
  npcId: string;
  title: string;
  description: string;
  steps: StoryStep[];
  reward: { coins: number; petals: number; xp: number; seeds?: Record<string, number>; materials?: Record<string, number> };
}

export const STORY_QUESTS: StoryQuestDef[] = [
  {
    id: "sq_forgotten_garden",
    npcId: "grandma_rose",
    title: "The Forgotten Garden",
    description: "Help Grandma Rose wake the starter meadow back to life.",
    steps: [
      { id: "s1", label: "Plant 5 seeds", event: "plant", target: 5 },
      { id: "s2", label: "Water 3 flowers", event: "water", target: 3 },
      { id: "s3", label: "Harvest 3 flowers", event: "harvest", target: 3 },
      { id: "s4", label: "Return to Grandma Rose", event: "talk", target: 1 },
    ],
    reward: { coins: 80, petals: 4, xp: 35, seeds: { bluebell: 2, cosmos: 2 }, materials: { golden_pollen: 2 } },
  },
  {
    id: "sq_workshop_opening",
    npcId: "lily",
    title: "Opening Day Bouquets",
    description: "Prepare fresh bouquets to help Lily reopen the Flower Workshop.",
    steps: [
      { id: "s1", label: "Harvest 4 flowers", event: "harvest", target: 4 },
      { id: "s2", label: "Craft 1 bouquet", event: "bouquet", target: 1 },
      { id: "s3", label: "Visit Lily in the Storybook", event: "talk", target: 1 },
    ],
    reward: { coins: 110, petals: 5, xp: 40, seeds: { rose: 1 }, materials: { pet_treat: 2 } },
  },
  {
    id: "sq_fairy_alchemy",
    npcId: "pip",
    title: "Dewdrop Hybrids",
    description: "Discover the secret magic of crossbreeding with Pip.",
    steps: [
      { id: "s1", label: "Discover 1 hybrid flower", event: "hybrid", target: 1 },
      { id: "s2", label: "Snap 1 scrapbook photo", event: "photo", target: 1 },
    ],
    reward: { coins: 120, petals: 8, xp: 45, seeds: { crystal_rose: 1 }, materials: { star_compost: 2 } },
  },
  {
    id: "sq_companion_trail",
    npcId: "oliver",
    title: "Furry Garden Guide",
    description: "Oliver thinks the garden needs a cheerful four-legged friend.",
    steps: [
      { id: "s1", label: "Adopt a garden pet", event: "pet", target: 1 },
      { id: "s2", label: "Discover an aquatic friend", event: "fish", target: 1 },
    ],
    reward: { coins: 140, petals: 6, xp: 45, materials: { fish_flakes: 3, pet_treat: 3 } },
  },
  {
    id: "sq_hidden_map",
    npcId: "theo",
    title: "Whispers Behind the Ivy",
    description: "Uncover hidden puzzles and secret treasure chests with Theo.",
    steps: [
      { id: "s1", label: "Open 1 secret treasure chest", event: "treasure", target: 1 },
      { id: "s2", label: "Harvest 1 greenhouse plant", event: "greenhouse", target: 1 },
    ],
    reward: { coins: 200, petals: 12, xp: 60, seeds: { star_lily: 1 }, materials: { golden_pollen: 3 } },
  },
];
export const STORY_QUEST_MAP: Record<string, StoryQuestDef> = Object.fromEntries(STORY_QUESTS.map((q) => [q.id, q]));
