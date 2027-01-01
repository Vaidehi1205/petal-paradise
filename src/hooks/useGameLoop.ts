import { useEffect } from "react";
import { RAIN_WATER_INTERVAL_MS } from "../game/data/config";
import { isRaining, tickWeather } from "../game/systems/weather";
import { ensureDailyQuests } from "../services/quests";
import { rainWaterAll } from "../services/watering";

/** Low-frequency simulation tick (weather, rain watering, daily quest rollover). Growth itself is timestamp-based. */
export function useGameLoop() {
  useEffect(() => {
    let lastRain = 0;
    const tick = () => {
      const now = Date.now();
      tickWeather(now);
      if (isRaining() && now - lastRain >= RAIN_WATER_INTERVAL_MS) { lastRain = now; rainWaterAll(); }
      ensureDailyQuests();
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
}
