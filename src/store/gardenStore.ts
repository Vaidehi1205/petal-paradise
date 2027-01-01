import { create } from "zustand";
import type { WeatherType } from "../game/data/config";

export interface Plant {
  id: string;
  col: number;
  row: number;
  flowerId: string;
  plantedAt: number; // epoch ms
  reducedMs: number; // growth time skipped through watering
  wateredStage: number; // last stage that was watered (-1 = never)
}

export interface PlacedDeco { id: string; defId: string; col: number; row: number }

export interface Weather {
  type: WeatherType;
  until: number;
  special: "rainbow" | null;
  specialUntil: number;
}

export interface GardenData {
  plants: Record<string, Plant>; // key "col,row"
  decorations: PlacedDeco[];
  weather: Weather;
}

export const freshGarden = (): GardenData => ({
  plants: {},
  decorations: [],
  weather: { type: "sunny", until: Date.now() + 4 * 60_000, special: null, specialUntil: 0 },
});

interface GardenActions {
  loadData: (d: GardenData) => void;
  reset: () => void;
  setPlant: (key: string, p: Plant) => void;
  removePlant: (key: string) => Plant | undefined;
  patchPlant: (key: string, patch: Partial<Plant>) => void;
  addDeco: (d: PlacedDeco) => void;
  removeDeco: (id: string) => PlacedDeco | undefined;
  setWeather: (w: Weather) => void;
}

export const useGardenStore = create<GardenData & GardenActions>((set, get) => ({
  ...freshGarden(),
  loadData: (d) => set({ plants: d.plants, decorations: d.decorations, weather: d.weather }),
  reset: () => set({ ...freshGarden() }),
  setPlant: (key, p) => set((s) => ({ plants: { ...s.plants, [key]: p } })),
  removePlant: (key) => {
    const p = get().plants[key];
    if (!p) return undefined;
    const next = { ...get().plants };
    delete next[key];
    set({ plants: next });
    return p;
  },
  patchPlant: (key, patch) =>
    set((s) => (s.plants[key] ? { plants: { ...s.plants, [key]: { ...s.plants[key], ...patch } } } : s)),
  addDeco: (d) => set((s) => ({ decorations: [...s.decorations, d] })),
  removeDeco: (id) => {
    const d = get().decorations.find((x) => x.id === id);
    if (!d) return undefined;
    set((s) => ({ decorations: s.decorations.filter((x) => x.id !== id) }));
    return d;
  },
  setWeather: (w) => set({ weather: w }),
}));
