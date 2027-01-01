import { DECO_MAP } from "../game/data/items";
import { tileAt } from "../game/data/map";
import { spawnDust } from "../game/engine/fx";
import { uid } from "../game/utils/helpers";
import { useGameStore } from "../store/gameStore";
import { useGardenStore, type PlacedDeco } from "../store/gardenStore";
import { useUIStore } from "../store/uiStore";
import { playSfx } from "./audio";
import { trackStatOnly } from "./stats";
import { checkAchievements } from "./quests";
import { queueSave } from "./saving";
import type { Check } from "./planting";

export function decoAt(col: number, row: number, ignoreId?: string): PlacedDeco | undefined {
  return useGardenStore.getState().decorations.find((d) => {
    if (d.id === ignoreId) return false;
    const def = DECO_MAP[d.defId];
    return col >= d.col && col < d.col + def.w && row >= d.row && row < d.row + def.h;
  });
}

/** Grid placement with collision checks: only free grass tiles, whole footprint must fit. */
export function checkPlaceDeco(defId: string, col: number, row: number): Check {
  const def = DECO_MAP[defId];
  if (!def) return { ok: false, reason: "Select a decoration first." };
  for (let dx = 0; dx < def.w; dx++) for (let dy = 0; dy < def.h; dy++) {
    const t = tileAt(col + dx, row + dy);
    if (!t) return { ok: false, reason: "That doesn't fit inside the garden." };
    if (t.kind !== "grass") return { ok: false, reason: "Decorations can only go on grass." };
    if (decoAt(col + dx, row + dy)) return { ok: false, reason: "Another decoration is in the way." };
  }
  return { ok: true };
}

export function placeDeco(col: number, row: number): boolean {
  const ui = useUIStore.getState();
  const defId = ui.selectedDeco;
  if (!defId) { ui.toast("Select a decoration from the bar below.", "info"); return false; }
  if ((useGameStore.getState().inventory.decorations[defId] ?? 0) <= 0) { playSfx("error"); ui.toast("You have none left — buy more in the Shop.", "warn"); return false; }
  const c = checkPlaceDeco(defId, col, row);
  if (!c.ok) { playSfx("error"); ui.toast(c.reason!, "warn"); return false; }
  if (!useGameStore.getState().removeItem("decorations", defId)) return false;
  useGardenStore.getState().addDeco({ id: uid(), defId, col, row });
  trackStatOnly("decorationsPlaced");
  spawnDust(col, row);
  playSfx("place");
  if ((useGameStore.getState().inventory.decorations[defId] ?? 0) <= 0) ui.selectDeco(null);
  checkAchievements();
  queueSave();
  return true;
}

/** Lifts a decoration back into the inventory. Returns its definition id. */
export function pickupDeco(col: number, row: number): string | null {
  const d = decoAt(col, row);
  if (!d) return null;
  const removed = useGardenStore.getState().removeDeco(d.id);
  if (!removed) return null;
  useGameStore.getState().addItem("decorations", removed.defId);
  playSfx("place");
  queueSave();
  return removed.defId;
}

export function decorateClick(col: number, row: number) {
  const ui = useUIStore.getState();
  const existing = decoAt(col, row);
  if (ui.decoMode === "remove") {
    if (!existing) { ui.toast("Tap a decoration to put it back in your inventory.", "info"); return; }
    pickupDeco(col, row);
    ui.toast("Decoration returned to your inventory.", "info");
    return;
  }
  if (existing) {
    // pick up to reposition
    const id = pickupDeco(col, row);
    if (id) { ui.selectDeco(id); ui.toast("Picked up — tap a grass tile to place it again.", "info"); }
    return;
  }
  placeDeco(col, row);
}
