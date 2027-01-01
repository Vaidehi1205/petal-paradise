import { GRID_COLS, GRID_ROWS, TILE } from "../data/config";
import { useUIStore } from "../../store/uiStore";
import { hitButterfly } from "./world";
import { greetButterfly } from "../../services/visitors";
import { plantSeed } from "../../services/planting";
import { waterPlant } from "../../services/watering";
import { harvestPlant } from "../../services/harvesting";
import { decorateClick } from "../../services/decorations";
import { playSfx } from "../../services/audio";

/** Handles a click/tap in logical world pixels. Returns true if something happened. */
export function handleWorldClick(wx: number, wy: number) {
  const b = hitButterfly(wx, wy);
  if (b) { greetButterfly(b); return true; }
  const col = Math.floor(wx / TILE), row = Math.floor(wy / TILE);
  if (col < 0 || row < 0 || col >= GRID_COLS || row >= GRID_ROWS) return false;
  return handleTileAction(col, row);
}

export function handleTileAction(col: number, row: number) {
  const ui = useUIStore.getState();
  switch (ui.tool) {
    case "plant": return plantSeed(col, row);
    case "water": return waterPlant(col, row);
    case "harvest": return harvestPlant(col, row);
    case "decorate": decorateClick(col, row); return true;
  }
}

export function selectTool(tool: "plant" | "water" | "harvest" | "decorate") {
  useUIStore.getState().setTool(tool);
  playSfx("click");
}
