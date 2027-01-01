import { FLOWER_MAP, type Currency } from "../game/data/flowers";
import { DECO_MAP, TOOL_MAP } from "../game/data/items";
import { MATERIAL_MAP } from "../game/data/floraFeatures";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";
import { playSfx } from "./audio";
import { queueSave } from "./saving";

export type ShopCategory = "seed" | "deco" | "tool" | "material";

export const canAfford = (price: number, currency: Currency) => {
  const p = useGameStore.getState().player;
  return (currency === "coins" ? p.coins : p.petals) >= price;
};

export function lookupItem(cat: ShopCategory, id: string) {
  if (cat === "seed") { const f = FLOWER_MAP[id]; return f && { name: `${f.name} seeds`, price: f.seedCost, currency: f.currency, unlockLevel: f.unlockLevel }; }
  if (cat === "deco") { const d = DECO_MAP[id]; return d && { name: d.name, price: d.price, currency: d.currency, unlockLevel: d.unlockLevel }; }
  if (cat === "material") { const m = MATERIAL_MAP[id]; return m && { name: m.name, price: m.price, currency: m.currency, unlockLevel: 1 }; }
  const t = TOOL_MAP[id];
  return t && { name: t.name, price: t.price, currency: t.currency, unlockLevel: t.unlockLevel };
}

export function buyItem(cat: ShopCategory, id: string, qty = 1): { ok: boolean; message: string } {
  const ui = useUIStore.getState();
  const g = useGameStore.getState();
  const item = lookupItem(cat, id);
  const fail = (message: string) => { playSfx("error"); ui.toast(message, "warn"); return { ok: false, message }; };
  if (!item) return fail("That item doesn't exist.");
  if (g.player.level < item.unlockLevel) return fail(`Unlocks at level ${item.unlockLevel}.`);
  const tool = cat === "tool" ? TOOL_MAP[id] : null;
  if (tool?.kind === "upgrade" && g.inventory.tools.includes(id)) return fail("You already own this tool.");
  if (tool?.kind === "upgrade") qty = 1;
  const total = item.price * qty;
  const coins = item.currency === "coins" ? total : 0;
  const petals = item.currency === "petals" ? total : 0;
  if (!g.spend(coins, petals)) {
    const missing = total - (item.currency === "coins" ? g.player.coins : g.player.petals);
    return fail(`Not enough ${item.currency} — you need ${missing} more.`);
  }
  if (cat === "seed") {
    g.addItem("seeds", id, qty);
    if (!useUIStore.getState().selectedSeed) ui.selectSeed(id);
  } else if (cat === "deco") g.addItem("decorations", id, qty);
  else if (cat === "material") g.addItem("materials", id, qty);
  else if (tool?.kind === "upgrade") useGameStore.setState((s) => ({ inventory: { ...s.inventory, tools: [...s.inventory.tools, id] } }));
  else g.addItem("consumables", id, qty);
  playSfx("buy");
  ui.toast(`Bought ${qty > 1 ? qty + "× " : ""}${item.name}!`, "success");
  queueSave();
  return { ok: true, message: "Purchased" };
}
