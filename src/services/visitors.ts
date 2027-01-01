import { COLLECTIBLE_MAP } from "../game/data/items";
import { spawnFloat, spawnSparks } from "../game/engine/fx";
import type { Butterfly } from "../game/engine/world";
import { butterflyBonus } from "../game/systems/growth";
import { isRainbow } from "../game/systems/weather";
import { pickWeighted } from "../game/utils/helpers";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";
import { playSfx } from "./audio";
import { emitGameEvent } from "./events";
import { queueSave } from "./saving";

/** Each butterfly can be greeted exactly once – `collected` is flipped before any reward is granted. */
export function greetButterfly(b: Butterfly): boolean {
  if (b.collected) return false;
  b.collected = true;
  b.collectedAt = Date.now();
  const g = useGameStore.getState();
  const petals = 1 + butterflyBonus() + (isRainbow() ? 1 : 0);
  g.addPetals(petals);
  spawnSparks(b.x, b.y, [b.wing, b.wing2, "#FFF9F0", "#F3DFAC"], 14);
  spawnFloat(b.x, b.y - 16, `+${petals}`, "petal", "#9C3553");

  if (Math.random() < (isRainbow() ? 0.2 : 0.09)) {
    const id = pickWeighted(["rainbow_scale", "dew_pearl", "golden_feather"], (i) => ({ rainbow_scale: 70, dew_pearl: 25, golden_feather: 5 }[i] ?? 1));
    g.addItem("collectibles", id);
    useUIStore.getState().toast(`The butterfly left you a ${COLLECTIBLE_MAP[id].name}!`, "achievement", COLLECTIBLE_MAP[id].description);
  }
  playSfx("butterfly");
  emitGameEvent("BUTTERFLY_GREETED");
  queueSave();
  return true;
}
