import { create } from "zustand";
import { DEFAULT_AVATAR, type CottageRoomId, type PetSpecies } from "../game/data/worldFeatures";

// Feature 1: Breeding station slot
export interface BreedingSlot {
  id: string;
  parentA: string;
  parentB: string;
  recipeId: string;
  resultId: string;
  startedAt: number;
  durationMs: number;
  claimed: boolean;
}

// Feature 2: Pet data model
export interface PetData {
  id: string;
  species: PetSpecies;
  name: string;
  happiness: number; // 0..100
  friendship: number; // 0..100
  level: number;
  hunger: number; // 0..100 (100 = full)
  location: string;
  x: number; // logical world coord
  y: number;
  accessories: string[];
  lastInteractionAt: number;
  lastGiftAt: number;
}

// Feature 3: Greenhouse
export interface GreenhousePlant {
  bedId: string;
  flowerId: string;
  plantedAt: number;
  bonusMs: number; // time saved via fertilizer / ideal conditions
  fertilized: boolean;
}

export interface GreenhouseState {
  unlocked: boolean;
  temp: number; // °C (12..32)
  moisture: number; // 0..100
  light: number; // 0..100
  beds: Record<string, GreenhousePlant>;
  lastTickAt: number;
}

// Feature 4: Avatar customization
export interface AvatarState {
  hairStyle: string;
  hairColor: string;
  outfit: string;
  apron: string;
  boots: string;
  hat: string;
  bag: string;
  accessory: string;
}

// Feature 5: Cottage decoration
export interface PlacedFurniture {
  id: string;
  defId: string;
  room: CottageRoomId;
  col: number; // 0..7
  row: number; // 0..4
  rotated: boolean;
}

export interface CottageState {
  activeRoom: CottageRoomId;
  wallpapers: Record<CottageRoomId, string>;
  floorings: Record<CottageRoomId, string>;
  furniture: PlacedFurniture[];
}

// Feature 7: Photo metadata (images live in IndexedDB)
export interface PhotoMeta {
  id: string;
  caption: string;
  frameId: string;
  stickers: { emoji: string; x: number; y: number }[];
  challengeId?: string;
  tags: string[];
  createdAt: number;
}

// Feature 8: Pond
export interface PondCreature {
  id: string;
  speciesId: string;
  name: string;
  x: number; // 0..100 relative %
  y: number; // 0..100 relative %
  happiness: number;
  adoptedAt: number;
}

export interface PondState {
  unlocked: boolean;
  creatures: PondCreature[];
  lastFedAt: number;
  lilyPads: number;
}

export interface FeatureData {
  breedingSlots: BreedingSlot[];
  pets: PetData[];
  greenhouse: GreenhouseState;
  avatar: AvatarState;
  cottage: CottageState;
  pond: PondState;
  photos: PhotoMeta[];
}

export const freshFeatures = (): FeatureData => ({
  breedingSlots: [],
  pets: [],
  greenhouse: {
    unlocked: false,
    temp: 21,
    moisture: 62,
    light: 68,
    beds: {},
    lastTickAt: Date.now(),
  },
  avatar: { ...DEFAULT_AVATAR },
  cottage: {
    activeRoom: "living",
    wallpapers: { living: "cream_stripe", bedroom: "blush_petal", kitchen: "sage_botanical", reading: "lavender_mist" },
    floorings: { living: "oak", bedroom: "honey_pine", kitchen: "checker", reading: "oak" },
    furniture: [],
  },
  pond: {
    unlocked: false,
    creatures: [],
    lastFedAt: 0,
    lilyPads: 3,
  },
  photos: [],
});

interface FeatureActions {
  loadFeatures: (d: FeatureData) => void;
  resetFeatures: () => void;
  setBreedingSlots: (slots: BreedingSlot[]) => void;
  setPets: (pets: PetData[]) => void;
  patchGreenhouse: (p: Partial<GreenhouseState>) => void;
  patchAvatar: (p: Partial<AvatarState>) => void;
  patchCottage: (p: Partial<CottageState>) => void;
  patchPond: (p: Partial<PondState>) => void;
  addPhotoMeta: (m: PhotoMeta) => void;
  updatePhotoMeta: (id: string, patch: Partial<PhotoMeta>) => void;
  removePhotoMeta: (id: string) => void;
}

export const useFeatureStore = create<FeatureData & FeatureActions>((set) => ({
  ...freshFeatures(),
  loadFeatures: (d) => set({ ...d }),
  resetFeatures: () => set({ ...freshFeatures() }),
  setBreedingSlots: (breedingSlots) => set({ breedingSlots }),
  setPets: (pets) => set({ pets }),
  patchGreenhouse: (p) => set((s) => ({ greenhouse: { ...s.greenhouse, ...p } })),
  patchAvatar: (p) => set((s) => ({ avatar: { ...s.avatar, ...p } })),
  patchCottage: (p) => set((s) => ({ cottage: { ...s.cottage, ...p } })),
  patchPond: (p) => set((s) => ({ pond: { ...s.pond, ...p } })),
  addPhotoMeta: (m) => set((s) => ({ photos: [m, ...s.photos] })),
  updatePhotoMeta: (id, patch) => set((s) => ({ photos: s.photos.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
  removePhotoMeta: (id) => set((s) => ({ photos: s.photos.filter((p) => p.id !== id) })),
}));
