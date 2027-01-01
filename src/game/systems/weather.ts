import { useGardenStore, type Weather } from "../../store/gardenStore";
import { useUIStore } from "../../store/uiStore";
import { pickWeighted } from "../utils/helpers";
import type { WeatherType } from "../data/config";
import { setRainAmbience } from "../../services/audio";

const DURATION: Record<WeatherType, [number, number]> = {
  sunny: [3 * 60_000, 5 * 60_000],
  cloudy: [2 * 60_000, 4 * 60_000],
  rainy: [90_000, 3 * 60_000],
};

export function rollWeather(prev: Weather, now = Date.now()): Weather {
  const options: { t: WeatherType; w: number }[] = [
    { t: "sunny", w: 50 },
    { t: "cloudy", w: 30 },
    { t: "rainy", w: prev.type === "rainy" ? 0 : 20 },
  ];
  const type = pickWeighted(options, (o) => o.w).t;
  const [lo, hi] = DURATION[type];
  let special: Weather["special"] = null, specialUntil = 0;
  // a rainbow sometimes follows the rain – it makes rare seeds likelier
  if (prev.type === "rainy" && type !== "rainy" && Math.random() < 0.45) { special = "rainbow"; specialUntil = now + 150_000; }
  return { type, until: now + lo + Math.random() * (hi - lo), special, specialUntil };
}

export function isRaining() {
  return useGardenStore.getState().weather.type === "rainy";
}
export function isRainbow(now = Date.now()) {
  const w = useGardenStore.getState().weather;
  return w.special === "rainbow" && w.specialUntil > now;
}

const MESSAGES: Record<WeatherType, string> = {
  sunny: "The sun peeks out — a lovely day to garden ☀️",
  cloudy: "Clouds are drifting in ☁️",
  rainy: "It's raining! Your plants are being watered 🌧️",
};

export function tickWeather(now = Date.now(), announce = true) {
  const g = useGardenStore.getState();
  let w = g.weather;
  if (now >= w.until) {
    w = rollWeather(w, now);
    g.setWeather(w);
    if (announce) {
      useUIStore.getState().toast(MESSAGES[w.type], "info");
      if (w.special === "rainbow") useUIStore.getState().toast("A rainbow appeared! Rare seeds are likelier 🌈", "success");
    }
  } else if (w.special && w.specialUntil <= now) {
    g.setWeather({ ...w, special: null, specialUntil: 0 });
  }
  setRainAmbience(useGardenStore.getState().weather.type === "rainy");
}

export function summonRain(ms = 90_000) {
  const now = Date.now();
  useGardenStore.getState().setWeather({ type: "rainy", until: now + ms, special: null, specialUntil: 0 });
  setRainAmbience(true);
  useUIStore.getState().toast(MESSAGES.rainy, "info");
}
