import { SAVE_BACKUP_KEY, SAVE_CORRUPT_KEY, SAVE_KEY, SAVE_VERSION, SETTINGS_KEY, GRID_COLS, GRID_ROWS } from "../game/data/config";
import { FLOWER_MAP } from "../game/data/flowers";
import { COLLECTIBLE_MAP, DECO_MAP, TOOL_MAP } from "../game/data/items";
import { BOUQUET_MAP, CUSTOMER_ORDERS, MATERIAL_MAP, RECIPE_BY_ID } from "../game/data/floraFeatures";
import {
  AQUATIC_MAP,
  COTTAGE_ROOMS,
  DEFAULT_AVATAR,
  EXPLORE_ZONES,
  FLOORINGS,
  FURNITURE_MAP,
  NPC_MAP,
  PET_ACC_MAP,
  PET_SPECIES_MAP,
  POND_DECOS,
  PHOTO_CHALLENGES,
  STORY_QUEST_MAP,
  WALLPAPERS,
  WARDROBE_MAP,
  type CottageRoomId,
} from "../game/data/worldFeatures";
import { AREA_MAP, tileAt } from "../game/data/map";
import { ACHIEVEMENTS, EMPTY_STATS, QUEST_TEMPLATES, type Quest } from "../game/data/quests";
import { clamp, uid } from "../game/utils/helpers";
import {
  defaultSettings, freshGameData, useGameStore,
  type GameData, type Inventory, type JournalEntry, type Rec, type Settings, type StoryQuestProgress,
} from "../store/gameStore";
import { freshGarden, useGardenStore, type GardenData, type Plant, type PlacedDeco } from "../store/gardenStore";
import { freshFeatures, useFeatureStore, type BreedingSlot, type FeatureData, type PetData, type PlacedFurniture, type PondCreature } from "../store/featureStore";
import { useUIStore } from "../store/uiStore";

export interface SaveData extends GameData {
  version: number;
  savedAt: number;
  garden: GardenData;
  features: FeatureData;
}

const isObj = (v: unknown): v is Record<string, any> => !!v && typeof v === "object" && !Array.isArray(v);
const num = (v: unknown, def: number, min = -Infinity, max = Infinity) =>
  typeof v === "number" && Number.isFinite(v) ? clamp(v, min, max) : def;
const int = (v: unknown, def: number, min?: number, max?: number) => Math.floor(num(v, def, min, max));
const strArr = (v: unknown, pred?: (s: string) => boolean): string[] =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string" && (!pred || pred(x))))] : [];

function recOf(v: unknown, known: (id: string) => boolean): Rec {
  const out: Rec = {};
  if (!isObj(v)) return out;
  for (const [k, n] of Object.entries(v)) {
    if (known(k) && typeof n === "number" && Number.isFinite(n) && n > 0) out[k] = Math.floor(n);
  }
  return out;
}

const WEATHERS = ["sunny", "cloudy", "rainy"];
const ROOM_IDS = new Set<string>(COTTAGE_ROOMS.map((r) => r.id));

/** Safely validates and migrates feature data; corrupted optional subsections fall back cleanly. */
function validateFeatures(raw: unknown): FeatureData {
  const base = freshFeatures();
  if (!isObj(raw)) return base;

  // Breeding slots
  const breedingSlots: BreedingSlot[] = [];
  if (Array.isArray(raw.breedingSlots)) {
    for (const s of raw.breedingSlots) {
      if (!isObj(s) || !RECIPE_BY_ID[s.recipeId] || !FLOWER_MAP[s.resultId]) continue;
      breedingSlots.push({
        id: typeof s.id === "string" ? s.id : uid(),
        parentA: typeof s.parentA === "string" ? s.parentA : RECIPE_BY_ID[s.recipeId].parentA,
        parentB: typeof s.parentB === "string" ? s.parentB : RECIPE_BY_ID[s.recipeId].parentB,
        recipeId: s.recipeId,
        resultId: s.resultId,
        startedAt: num(s.startedAt, Date.now()),
        durationMs: Math.max(1000, num(s.durationMs, 30_000)),
        claimed: s.claimed === true,
      });
    }
  }

  // Pets
  const pets: PetData[] = [];
  if (Array.isArray(raw.pets)) {
    for (const p of raw.pets) {
      if (!isObj(p) || !PET_SPECIES_MAP[p.species as keyof typeof PET_SPECIES_MAP]) continue;
      pets.push({
        id: typeof p.id === "string" ? p.id : uid(),
        species: p.species,
        name: typeof p.name === "string" && p.name.trim() ? p.name.trim().slice(0, 18) : PET_SPECIES_MAP[p.species as keyof typeof PET_SPECIES_MAP].label,
        happiness: int(p.happiness, 80, 0, 100),
        friendship: int(p.friendship, 10, 0, 100),
        level: int(p.level, 1, 1, 20),
        hunger: int(p.hunger, 80, 0, 100),
        location: typeof p.location === "string" ? p.location : "Meadow",
        x: num(p.x, 220, 40, GRID_COLS * 64 - 40),
        y: num(p.y, 260, 40, GRID_ROWS * 64 - 40),
        accessories: strArr(p.accessories, (id) => !!PET_ACC_MAP[id]),
        lastInteractionAt: num(p.lastInteractionAt, Date.now()),
        lastGiftAt: num(p.lastGiftAt, 0),
      });
    }
  }

  // Greenhouse
  const gh = isObj(raw.greenhouse) ? raw.greenhouse : {};
  const beds: FeatureData["greenhouse"]["beds"] = {};
  if (isObj(gh.beds)) {
    for (const [bedId, pl] of Object.entries(gh.beds)) {
      if (!isObj(pl) || !FLOWER_MAP[pl.flowerId]) continue;
      beds[bedId] = {
        bedId,
        flowerId: pl.flowerId,
        plantedAt: num(pl.plantedAt, Date.now()),
        bonusMs: Math.max(0, num(pl.bonusMs, 0)),
        fertilized: pl.fertilized === true,
      };
    }
  }
  const greenhouse = {
    unlocked: gh.unlocked === true,
    temp: clamp(num(gh.temp, base.greenhouse.temp), 12, 32),
    moisture: clamp(num(gh.moisture, base.greenhouse.moisture), 0, 100),
    light: clamp(num(gh.light, base.greenhouse.light), 0, 100),
    beds,
    lastTickAt: num(gh.lastTickAt, Date.now()),
  };

  // Avatar
  const av = isObj(raw.avatar) ? raw.avatar : {};
  const pickAv = (slot: keyof typeof DEFAULT_AVATAR) =>
    typeof av[slot] === "string" && WARDROBE_MAP[av[slot]]?.slot === slot ? av[slot] : DEFAULT_AVATAR[slot];
  const avatar = {
    hairStyle: pickAv("hairStyle"),
    hairColor: pickAv("hairColor"),
    outfit: pickAv("outfit"),
    apron: pickAv("apron"),
    boots: pickAv("boots"),
    hat: pickAv("hat"),
    bag: pickAv("bag"),
    accessory: pickAv("accessory"),
  };

  // Cottage
  const ct = isObj(raw.cottage) ? raw.cottage : {};
  const wallpaperIds = new Set(WALLPAPERS.map((w) => w.id));
  const flooringIds = new Set(FLOORINGS.map((f) => f.id));
  const wallpapers = { ...base.cottage.wallpapers };
  const floorings = { ...base.cottage.floorings };
  if (isObj(ct.wallpapers)) {
    for (const [room, id] of Object.entries(ct.wallpapers)) {
      if (ROOM_IDS.has(room) && typeof id === "string" && wallpaperIds.has(id)) {
        wallpapers[room as CottageRoomId] = id;
      }
    }
  }
  if (isObj(ct.floorings)) {
    for (const [room, id] of Object.entries(ct.floorings)) {
      if (ROOM_IDS.has(room) && typeof id === "string" && flooringIds.has(id)) {
        floorings[room as CottageRoomId] = id;
      }
    }
  }

  const furniture: PlacedFurniture[] = [];
  if (Array.isArray(ct.furniture)) {
    for (const f of ct.furniture) {
      if (!isObj(f) || !FURNITURE_MAP[f.defId] || !ROOM_IDS.has(f.room)) continue;
      const def = FURNITURE_MAP[f.defId];
      const rotated = f.rotated === true && !!def.rotatable;
      const col = int(f.col, 0, 0, 7);
      const row = int(f.row, 0, 0, 4);
      const w = rotated ? def.h : def.w;
      const h = rotated ? def.w : def.h;
      if (col + w > 8 || row + h > 5) continue;
      const overlap = furniture.some((placed) => {
        if (placed.room !== f.room) return false;
        const pd = FURNITURE_MAP[placed.defId];
        if (!pd) return false;
        const pw = placed.rotated ? pd.h : pd.w;
        const ph = placed.rotated ? pd.w : pd.h;
        return col < placed.col + pw && col + w > placed.col && row < placed.row + ph && row + h > placed.row;
      });
      if (overlap) continue;
      furniture.push({
        id: typeof f.id === "string" ? f.id : uid(),
        defId: f.defId,
        room: f.room as CottageRoomId,
        col,
        row,
        rotated,
      });
    }
  }
  const cottage = {
    activeRoom: (ROOM_IDS.has(ct.activeRoom) ? ct.activeRoom : "living") as CottageRoomId,
    wallpapers,
    floorings,
    furniture,
  };

  // Pond
  const pd = isObj(raw.pond) ? raw.pond : {};
  const creatures: PondCreature[] = [];
  if (Array.isArray(pd.creatures)) {
    for (const c of pd.creatures) {
      if (!isObj(c) || !AQUATIC_MAP[c.speciesId]) continue;
      creatures.push({
        id: typeof c.id === "string" ? c.id : uid(),
        speciesId: c.speciesId,
        name: typeof c.name === "string" && c.name.trim() ? c.name.trim().slice(0, 18) : AQUATIC_MAP[c.speciesId].name,
        x: clamp(num(c.x, 50), 10, 90),
        y: clamp(num(c.y, 50), 15, 85),
        happiness: int(c.happiness, 80, 0, 100),
        adoptedAt: num(c.adoptedAt, Date.now()),
      });
    }
  }
  const pond = {
    unlocked: pd.unlocked === true,
    creatures,
    lastFedAt: num(pd.lastFedAt, 0),
    lilyPads: int(pd.lilyPads, 3, 1, 8),
  };

  // Photo metadata (blobs stored separately in IndexedDB)
  const photos: FeatureData["photos"] = [];
  if (Array.isArray(raw.photos)) {
    for (const ph of raw.photos) {
      if (!isObj(ph) || typeof ph.id !== "string") continue;
      photos.push({
        id: ph.id,
        caption: typeof ph.caption === "string" ? ph.caption.slice(0, 120) : "",
        frameId: typeof ph.frameId === "string" ? ph.frameId : "polaroid",
        stickers: Array.isArray(ph.stickers)
          ? ph.stickers
              .filter((st: unknown) => isObj(st) && typeof st.emoji === "string")
              .slice(0, 12)
              .map((st: any) => ({ emoji: st.emoji, x: clamp(num(st.x, 50), 0, 100), y: clamp(num(st.y, 50), 0, 100) }))
          : [],
        challengeId: typeof ph.challengeId === "string" ? ph.challengeId : undefined,
        tags: strArr(ph.tags),
        createdAt: num(ph.createdAt, Date.now()),
      });
    }
  }

  return { breedingSlots, pets, greenhouse, avatar, cottage, pond, photos };
}

/** Validates, migrates (v1 -> v2), and sanitises a parsed save. Returns null if unusable. */
export function validateSave(raw: unknown): SaveData | null {
  if (!isObj(raw)) return null;
  if (typeof raw.version !== "number" || raw.version < 1 || raw.version > SAVE_VERSION) return null;
  if (!isObj(raw.player) || !isObj(raw.garden)) return null;

  const base = freshGameData();
  const p = raw.player;
  const player = {
    name: typeof p.name === "string" && p.name.trim() ? p.name.trim().slice(0, 20) : base.player.name,
    level: int(p.level, 1, 1, 30),
    xp: Math.max(0, num(p.xp, 0)),
    coins: int(p.coins, 0, 0, 1e9),
    petals: int(p.petals, 0, 0, 1e9),
  };

  const i = isObj(raw.inventory) ? raw.inventory : {};
  const isV1 = raw.version === 1;
  const inventory: Inventory = {
    seeds: recOf(i.seeds, (k) => !!FLOWER_MAP[k]),
    flowers: recOf(i.flowers, (k) => !!FLOWER_MAP[k]),
    decorations: recOf(i.decorations, (k) => !!DECO_MAP[k]),
    collectibles: recOf(i.collectibles, (k) => !!COLLECTIBLE_MAP[k]),
    consumables: recOf(i.consumables, (k) => TOOL_MAP[k]?.kind === "consumable"),
    bouquets: recOf(i.bouquets, (k) => !!BOUQUET_MAP[k]),
    materials: isV1 ? { ...base.inventory.materials } : recOf(i.materials, (k) => !!MATERIAL_MAP[k]),
    furniture: isV1 ? { ...base.inventory.furniture } : recOf(i.furniture, (k) => !!FURNITURE_MAP[k]),
    tools: strArr(i.tools, (t) => TOOL_MAP[t]?.kind === "upgrade"),
    wardrobe: strArr(i.wardrobe, (w) => !!WARDROBE_MAP[w]),
    petAccessories: strArr(i.petAccessories, (a) => !!PET_ACC_MAP[a]),
    pondDecos: strArr(i.pondDecos, (d) => POND_DECOS.some((pd) => pd.id === d)),
  };

  const pr = isObj(raw.progress) ? raw.progress : {};
  const daily: Quest[] = [];
  if (Array.isArray(pr.daily)) {
    for (const q of pr.daily) {
      if (!isObj(q) || !QUEST_TEMPLATES[q.type as keyof typeof QUEST_TEMPLATES] || typeof q.id !== "string") continue;
      const target = int(q.target, 1, 1, 1000);
      daily.push({
        id: q.id, type: q.type, title: typeof q.title === "string" ? q.title : "Quest", target,
        progress: int(q.progress, 0, 0, target), claimed: q.claimed === true,
        reward: { coins: int(q.reward?.coins, 0, 0, 1e6), petals: int(q.reward?.petals, 0, 0, 1e6), xp: int(q.reward?.xp, 15, 0, 1e6) },
      });
    }
  }
  const journal: Record<string, JournalEntry> = {};
  if (isObj(pr.journal)) {
    for (const [k, v] of Object.entries(pr.journal)) {
      if (FLOWER_MAP[k] && isObj(v)) journal[k] = { discoveredAt: num(v.discoveredAt, Date.now()), harvested: int(v.harvested, 1, 0) };
    }
  }
  const achievements: Record<string, number> = {};
  if (isObj(pr.achievements)) {
    for (const a of ACHIEVEMENTS) if (typeof pr.achievements[a.id] === "number") achievements[a.id] = pr.achievements[a.id];
  }
  const areas = strArr(pr.unlockedAreas, (a) => !!AREA_MAP[a]);
  if (!areas.includes("meadow")) areas.unshift("meadow");
  const st = isObj(pr.stats) ? pr.stats : {};
  const stats = { ...EMPTY_STATS };
  (Object.keys(EMPTY_STATS) as (keyof typeof EMPTY_STATS)[]).forEach((k) => { stats[k] = int(st[k], 0, 0, 1e12); });

  const npcFriendship: Record<string, number> = { ...base.progress.npcFriendship };
  if (isObj(pr.npcFriendship)) {
    for (const [k, v] of Object.entries(pr.npcFriendship)) {
      if (NPC_MAP[k]) npcFriendship[k] = int(v, 0, 0, 100);
    }
  }
  const storyQuests: Record<string, StoryQuestProgress> = {};
  if (isObj(pr.storyQuests)) {
    for (const [k, v] of Object.entries(pr.storyQuests)) {
      if (STORY_QUEST_MAP[k] && isObj(v)) {
        storyQuests[k] = {
          step: int(v.step, 0, 0, STORY_QUEST_MAP[k].steps.length - 1),
          progress: int(v.progress, 0, 0, 999),
          completed: v.completed === true,
          claimed: v.claimed === true,
        };
      }
    }
  }

  const unlockedLocations = strArr(pr.unlockedLocations, (id) => EXPLORE_ZONES.some((z) => z.id === id));
  if (!unlockedLocations.includes("mossy_arch")) unlockedLocations.unshift("mossy_arch");

  const wallpapersOwned = strArr(pr.wallpapersOwned, (id) => WALLPAPERS.some((w) => w.id === id));
  if (!wallpapersOwned.includes("cream_stripe")) wallpapersOwned.unshift("cream_stripe");
  const flooringsOwned = strArr(pr.flooringsOwned, (id) => FLOORINGS.some((f) => f.id === id));
  if (!flooringsOwned.includes("oak")) flooringsOwned.unshift("oak");

  const letters = strArr(pr.letters, (id) => !!NPC_MAP[id]);
  if (!letters.includes("grandma_rose")) letters.unshift("grandma_rose");

  const progress = {
    dailyDate: typeof pr.dailyDate === "string" && daily.length ? pr.dailyDate : "",
    daily: daily.length ? daily : [],
    achievements,
    journal,
    unlockedAreas: areas,
    stats,
    tutorialDone: pr.tutorialDone === true,
    discoveredHybrids: strArr(pr.discoveredHybrids, (id) => !!FLOWER_MAP[id]),
    claimedTreasures: strArr(pr.claimedTreasures, (id) => EXPLORE_ZONES.some((z) => z.treasureId === id)),
    solvedPuzzles: strArr(pr.solvedPuzzles, (id) => EXPLORE_ZONES.some((z) => z.id === id)),
    unlockedLocations,
    discoveredAquatic: strArr(pr.discoveredAquatic, (id) => !!AQUATIC_MAP[id]),
    completedPhotoChallenges: strArr(pr.completedPhotoChallenges, (id) => PHOTO_CHALLENGES.some((ch) => ch.id === id)),
    completedOrders: strArr(pr.completedOrders, (id) => CUSTOMER_ORDERS.some((ord) => ord.id === id)),
    npcFriendship,
    storyQuests,
    unlockedStories: strArr(pr.unlockedStories, (id) => !!NPC_MAP[id]),
    letters,
    wallpapersOwned,
    flooringsOwned,
  };

  const s = isObj(raw.settings) ? raw.settings : {};
  const ds = defaultSettings();
  const settings: Settings = {
    musicOn: typeof s.musicOn === "boolean" ? s.musicOn : ds.musicOn,
    sfxOn: typeof s.sfxOn === "boolean" ? s.sfxOn : ds.sfxOn,
    musicVolume: num(s.musicVolume, ds.musicVolume, 0, 1),
    sfxVolume: num(s.sfxVolume, ds.sfxVolume, 0, 1),
    reducedMotion: typeof s.reducedMotion === "boolean" ? s.reducedMotion : ds.reducedMotion,
    showGrid: typeof s.showGrid === "boolean" ? s.showGrid : ds.showGrid,
  };

  const g = raw.garden;
  const plants: Record<string, Plant> = {};
  if (isObj(g.plants)) {
    for (const v of Object.values(g.plants)) {
      if (!isObj(v)) continue;
      const col = int(v.col, -1), row = int(v.row, -1);
      const tile = tileAt(col, row);
      if (!tile || tile.kind !== "soil" || !FLOWER_MAP[v.flowerId]) continue;
      if (typeof v.plantedAt !== "number" || !Number.isFinite(v.plantedAt)) continue;
      plants[`${col},${row}`] = {
        id: typeof v.id === "string" ? v.id : uid(), col, row, flowerId: v.flowerId,
        plantedAt: v.plantedAt, reducedMs: Math.max(0, num(v.reducedMs, 0)), wateredStage: int(v.wateredStage, -1, -1, 3),
      };
    }
  }
  const decorations: PlacedDeco[] = [];
  const taken = new Set<string>();
  if (Array.isArray(g.decorations)) {
    for (const d of g.decorations) {
      if (!isObj(d) || !DECO_MAP[d.defId]) continue;
      const def = DECO_MAP[d.defId];
      const col = int(d.col, -1), row = int(d.row, -1);
      let ok = col >= 0 && row >= 0 && col + def.w <= GRID_COLS && row + def.h <= GRID_ROWS;
      const cells: string[] = [];
      for (let dx = 0; ok && dx < def.w; dx++) for (let dy = 0; dy < def.h; dy++) {
        const k = `${col + dx},${row + dy}`;
        if (tileAt(col + dx, row + dy)?.kind !== "grass" || taken.has(k)) ok = false; else cells.push(k);
      }
      if (!ok) continue;
      cells.forEach((c) => taken.add(c));
      decorations.push({ id: typeof d.id === "string" ? d.id : uid(), defId: d.defId, col, row });
    }
  }
  const fw = freshGarden().weather;
  const w = isObj(g.weather) ? g.weather : {};
  const weather = {
    type: WEATHERS.includes(w.type) ? w.type : fw.type,
    until: num(w.until, fw.until),
    special: w.special === "rainbow" ? ("rainbow" as const) : null,
    specialUntil: num(w.specialUntil, 0),
  };

  // Auto-unlock pond if the player already unlocked Secret Pond area in v1 save
  const features = validateFeatures(raw.features);
  if (areas.includes("pond") && !features.pond.unlocked) {
    features.pond.unlocked = true;
  }

  return {
    version: SAVE_VERSION,
    savedAt: num(raw.savedAt, Date.now()),
    player,
    inventory,
    progress,
    settings,
    garden: { plants, decorations, weather },
    features,
  };
}

export function buildSnapshot(): SaveData {
  const g = useGameStore.getState();
  const gd = useGardenStore.getState();
  const f = useFeatureStore.getState();
  return {
    version: SAVE_VERSION,
    savedAt: Date.now(),
    player: g.player,
    inventory: g.inventory,
    progress: g.progress,
    settings: g.settings,
    garden: { plants: gd.plants, decorations: gd.decorations, weather: gd.weather },
    features: {
      breedingSlots: f.breedingSlots,
      pets: f.pets,
      greenhouse: f.greenhouse,
      avatar: f.avatar,
      cottage: f.cottage,
      pond: f.pond,
      photos: f.photos,
    },
  };
}

let saveEnabled = false;
export const enableSaving = () => { saveEnabled = true; };

/** Writes a save only if the snapshot validates; never overwrites a valid save with bad data. */
export function saveGame(): boolean {
  if (!saveEnabled) return false;
  try {
    const checked = validateSave(JSON.parse(JSON.stringify(buildSnapshot())));
    if (!checked) { console.warn("[Petal Paradise] snapshot failed validation – save skipped"); return false; }
    const prev = localStorage.getItem(SAVE_KEY);
    if (prev) {
      try { if (validateSave(JSON.parse(prev))) localStorage.setItem(SAVE_BACKUP_KEY, prev); } catch { /* ignore */ }
    }
    localStorage.setItem(SAVE_KEY, JSON.stringify(checked));
    useUIStore.getState().setHasSave(true);
    return true;
  } catch (e) {
    console.warn("[Petal Paradise] save failed", e);
    return false;
  }
}

let timer: ReturnType<typeof setTimeout> | null = null;
export function queueSave() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { timer = null; saveGame(); }, 350);
}

function readKey(key: string): { raw: string | null; data: SaveData | null } {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { raw: null, data: null };
    try { return { raw, data: validateSave(JSON.parse(raw)) }; } catch { return { raw, data: null }; }
  } catch { return { raw: null, data: null }; }
}

/** Loads a valid save, recovering from the backup if the main save is corrupted. */
export function loadSave(): SaveData | null {
  const main = readKey(SAVE_KEY);
  if (main.data) return main.data;
  if (main.raw) { try { localStorage.setItem(SAVE_CORRUPT_KEY, main.raw); } catch { /* ignore */ } }
  const backup = readKey(SAVE_BACKUP_KEY);
  if (backup.data) return backup.data;
  return null;
}

export function applySave(d: SaveData) {
  useGameStore.getState().loadData(d);
  useGardenStore.getState().loadData(d.garden);
  useFeatureStore.getState().loadFeatures(d.features);
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return;
    const s = JSON.parse(raw);
    if (!isObj(s)) return;
    const ds = defaultSettings();
    useGameStore.getState().patchSettings({
      musicOn: typeof s.musicOn === "boolean" ? s.musicOn : ds.musicOn,
      sfxOn: typeof s.sfxOn === "boolean" ? s.sfxOn : ds.sfxOn,
      musicVolume: num(s.musicVolume, ds.musicVolume, 0, 1),
      sfxVolume: num(s.sfxVolume, ds.sfxVolume, 0, 1),
      reducedMotion: typeof s.reducedMotion === "boolean" ? s.reducedMotion : ds.reducedMotion,
      showGrid: typeof s.showGrid === "boolean" ? s.showGrid : ds.showGrid,
    });
  } catch { /* ignore corrupted settings */ }
}

let persistenceReady = false;
export function initPersistence() {
  if (persistenceReady) return;
  persistenceReady = true;
  let prev = useGameStore.getState().settings;
  useGameStore.subscribe((s) => {
    if (s.settings !== prev) {
      prev = s.settings;
      try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s.settings)); } catch { /* ignore */ }
      if (saveEnabled) queueSave();
    }
  });
}
