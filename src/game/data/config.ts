// Central, tweakable game configuration.
export const GRID_COLS = 12;
export const GRID_ROWS = 8;
export const TILE = 64;
export const WORLD_W = GRID_COLS * TILE;
export const WORLD_H = GRID_ROWS * TILE;

export const SAVE_VERSION = 2;
export const SAVE_KEY = "petal-paradise-save-v1";
export const SAVE_BACKUP_KEY = "petal-paradise-save-v1-backup";
export const SAVE_CORRUPT_KEY = "petal-paradise-save-v1-corrupt";
export const SETTINGS_KEY = "petal-paradise-settings-v1";

export const XP_REWARDS = {
  plant: 2,
  water: 1,
  harvest: 5,
  quest: 15,
  discover: 20,
  hybrid: 30,
  craft: 12,
  pet: 4,
  treasure: 25,
  photo: 8,
  fish: 15,
  story: 25,
} as const;
// XP needed to go from level L to L+1  =  round(base * L ^ exponent)
export const XP_CONFIG = { base: 40, exponent: 1.5, maxLevel: 30 };

export const WATER_BASE_REDUCTION = 0.2;
export const RAIN_WATER_INTERVAL_MS = 4000;
// progress thresholds at which a plant enters stage 0..3
export const STAGE_AT = [0, 0.15, 0.45, 1];
export const STAGE_NAMES = ["Seed", "Sprout", "Growing", "In Bloom"];

export const START_STATE = {
  name: "Gardener",
  coins: 30,
  petals: 0,
  seeds: { daisy: 6, pink_tulip: 3 } as Record<string, number>,
};

export const PALETTE = {
  blush: "#E9B8C7",
  lavender: "#D8C6E9",
  sage: "#B9D5B1",
  cream: "#F3DFAC",
  earth: "#B78D70",
  sky: "#91B9C6",
  warm: "#FFF9F0",
  forest: "#536B50",
};

export const WEATHER_LABEL = { sunny: "Sunny", cloudy: "Cloudy", rainy: "Rainy" } as const;
export type WeatherType = keyof typeof WEATHER_LABEL;
