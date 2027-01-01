import { Store } from "lucide-react";
import { useUIStore } from "../../store/uiStore";
import { useGameStore } from "../../store/gameStore";
import { useGardenStore } from "../../store/gardenStore";
import { FLOWER_MAP } from "../../game/data/flowers";
import { DECO_MAP } from "../../game/data/items";
import { STAGE_NAMES } from "../../game/data/config";
import { AREA_MAP, tileAt } from "../../game/data/map";
import { isReady, plantProgress, plantStage, remainingMs, waterReduction, canBeWatered } from "../../game/systems/growth";
import { decoAt } from "../../services/decorations";
import { formatDuration } from "../../game/utils/helpers";
import { playSfx } from "../../services/audio";
import { useNow } from "../../hooks/useNow";
import { Art } from "../common/Art";

const INSTRUCTIONS = {
  plant: "Pick a seed, then tap an empty soil plot to plant it.",
  water: "Tap a growing plant to water it. Each watering skips part of its remaining time.",
  harvest: "Tap a sparkling, fully bloomed flower to collect it.",
  decorate: "Pick a decoration, then tap a free grass tile. Tap a placed one to move it.",
} as const;

function describeTile(col: number, row: number, now: number): string {
  const tile = tileAt(col, row);
  if (!tile) return "";
  const plant = useGardenStore.getState().plants[`${col},${row}`];
  if (plant) {
    const def = FLOWER_MAP[plant.flowerId];
    const stage = plantStage(plant, now);
    if (isReady(plant, now)) return `${def.name} — fully bloomed! Ready to harvest.`;
    const wet = !canBeWatered(plant, now) ? " · watered 💧" : "";
    return `${def.name} — ${STAGE_NAMES[stage]} ${Math.round(plantProgress(plant, now) * 100)}% · ready in ${formatDuration(remainingMs(plant, now))}${wet}`;
  }
  const deco = decoAt(col, row);
  if (deco) return `${DECO_MAP[deco.defId].name} (decoration)`;
  if (tile.kind === "soil") {
    const unlocked = useGameStore.getState().progress.unlockedAreas.includes(tile.area!);
    return unlocked ? `Empty soil plot · ${AREA_MAP[tile.area!].name}` : `Overgrown plot — unlock ${AREA_MAP[tile.area!].name} on the Garden Map`;
  }
  const names: Record<string, string> = { grass: "Grass — decorations can go here", path: "Garden path", fence: "Wooden fence", tree: "A leafy tree", bush: "A berry bush", rock: "A mossy rock", water: "A little pond" };
  return names[tile.kind] ?? "";
}

export function BottomBar() {
  const tool = useUIStore((s) => s.tool);
  const selectedSeed = useUIStore((s) => s.selectedSeed);
  const selectedDeco = useUIStore((s) => s.selectedDeco);
  const decoMode = useUIStore((s) => s.decoMode);
  const hover = useUIStore((s) => s.hover);
  const highlight = useUIStore((s) => s.highlight);
  const ui = useUIStore.getState();
  const seeds = useGameStore((s) => s.inventory.seeds);
  const decos = useGameStore((s) => s.inventory.decorations);
  const plants = useGardenStore((s) => s.plants);
  const now = useNow(500);

  const seedIds = Object.keys(seeds).filter((k) => seeds[k] > 0 && FLOWER_MAP[k]);
  const decoIds = Object.keys(decos).filter((k) => decos[k] > 0 && DECO_MAP[k]);
  const ready = Object.values(plants).filter((p) => isReady(p, now)).length;
  const growing = Object.keys(plants).length - ready;

  const chip = (active: boolean) =>
    `relative flex shrink-0 items-center gap-1 rounded-2xl border-2 border-forest px-1.5 py-0.5 text-xs font-extrabold transition ${active ? "bg-sage -translate-y-0.5 shadow-[0_3px_0_rgba(83,107,80,.45)]" : "bg-warm hover:-translate-y-0.5"}`;

  let selectedLabel: React.ReactNode = null;
  if (tool === "plant") {
    const def = selectedSeed ? FLOWER_MAP[selectedSeed] : null;
    selectedLabel = def ? (
      <div className="flex items-center gap-2"><Art kind="seed" id={def.id} size={44} /><div><p className="text-sm font-extrabold leading-tight">{def.name} seeds</p><p className="text-xs font-bold opacity-75">{seeds[def.id] ?? 0} left · grows in {def.growSec}s</p></div></div>
    ) : <p className="text-sm font-extrabold">No seed selected</p>;
  } else if (tool === "water") {
    selectedLabel = <div className="flex items-center gap-2"><Art kind="item" id="watering_can" size={44} /><div><p className="text-sm font-extrabold leading-tight">Watering can</p><p className="text-xs font-bold opacity-75">−{Math.round(waterReduction() * 100)}% remaining time</p></div></div>;
  } else if (tool === "harvest") {
    selectedLabel = <div className="text-sm font-extrabold"><p>{ready} ready to harvest</p><p className="text-xs font-bold opacity-75">{growing} still growing</p></div>;
  } else {
    const d = selectedDeco ? DECO_MAP[selectedDeco] : null;
    selectedLabel = d ? (
      <div className="flex items-center gap-2"><Art kind="deco" id={d.id} size={44} /><div><p className="text-sm font-extrabold leading-tight">{d.name}</p><p className="text-xs font-bold opacity-75">{decos[d.id] ?? 0} in bag · {d.w}×{d.h} tiles</p></div></div>
    ) : <p className="text-sm font-extrabold">{decoMode === "remove" ? "Remove mode" : "No decoration selected"}</p>;
  }

  return (
    <footer className={`paper safe-pb z-20 mx-1.5 mb-1.5 shrink-0 px-3 py-1.5 sm:mx-3 sm:mb-2 sm:py-2 ${highlight === "seedbar" ? "hl" : ""}`} style={{ borderRadius: "24px 20px 26px 22px / 20px 26px 22px 24px" }}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <div className="min-w-[150px]">{selectedLabel}</div>

        <div className="scroll-soft flex min-w-0 flex-1 basis-[200px] items-center gap-1.5 overflow-x-auto py-1">
          {tool === "plant" && (seedIds.length ? seedIds.map((id) => (
            <button key={id} className={chip(selectedSeed === id)} onClick={() => { playSfx("click"); ui.selectSeed(id); }} title={`${FLOWER_MAP[id].name} seeds`} aria-pressed={selectedSeed === id}>
              <Art kind="seed" id={id} size={34} />
              <span>×{seeds[id]}</span>
            </button>
          )) : (
            <button className="btn btn-pink btn-sm" onClick={() => ui.openModal("shop")}><Store size={16} /> Out of seeds — visit the Shop</button>
          ))}
          {tool === "decorate" && (
            <>
              <button className={`btn btn-sm ${decoMode === "place" ? "btn-sage" : "btn-warm"}`} onClick={() => { playSfx("click"); ui.setDecoMode("place"); }}>Place</button>
              <button className={`btn btn-sm ${decoMode === "remove" ? "btn-danger" : "btn-warm"}`} onClick={() => { playSfx("click"); ui.setDecoMode("remove"); }}>Remove</button>
              {decoIds.map((id) => (
                <button key={id} className={chip(selectedDeco === id && decoMode === "place")} onClick={() => { playSfx("click"); ui.setDecoMode("place"); ui.selectDeco(id); }} title={DECO_MAP[id].name}>
                  <Art kind="deco" id={id} size={34} /><span>×{decos[id]}</span>
                </button>
              ))}
              {!decoIds.length && <button className="btn btn-pink btn-sm" onClick={() => ui.openModal("shop")}><Store size={16} /> Buy decorations</button>}
            </>
          )}
          {tool === "water" && <p className="text-xs font-bold opacity-80">Plants can be watered once per growth stage. Rain waters them for free!</p>}
          {tool === "harvest" && <p className="text-xs font-bold opacity-80">Harvested flowers pay coins and XP, and fill your Flower Journal.</p>}
        </div>
      </div>
      <p className="mt-0.5 min-h-[1.25rem] text-xs font-bold text-forest sm:text-sm" aria-live="polite">
        {hover ? <span className="rounded-full bg-cream px-2 py-0.5 border border-forest/40">{describeTile(hover.col, hover.row, now)}</span> : <span className="opacity-80">{INSTRUCTIONS[tool]}</span>}
      </p>
    </footer>
  );
}
