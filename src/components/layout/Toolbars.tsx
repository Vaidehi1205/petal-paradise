import { Backpack, BedDouble, BookOpen, Camera, Compass, Droplets, Fish, FlaskConical, Flower2, Lamp, Map as MapIcon, PawPrint, ScrollText, Settings, Shirt, Sprout, Store, Scissors, LayoutGrid } from "lucide-react";
import { useState } from "react";
import { useUIStore, type ModalId, type ToolId } from "../../store/uiStore";
import { useGameStore } from "../../store/gameStore";
import { useGardenStore } from "../../store/gardenStore";
import { selectTool } from "../../game/engine/interaction";
import { isReady } from "../../game/systems/growth";
import { playSfx } from "../../services/audio";
import { useNow } from "../../hooks/useNow";

const TOOLS: { id: ToolId; label: string; icon: typeof Sprout; key: string; tip: string }[] = [
  { id: "plant", label: "Plant", icon: Sprout, key: "1", tip: "Plant seeds in soil plots (1)" },
  { id: "water", label: "Water", icon: Droplets, key: "2", tip: "Water growing plants (2)" },
  { id: "harvest", label: "Harvest", icon: Flower2, key: "3", tip: "Harvest bloomed flowers (3)" },
  { id: "decorate", label: "Decor", icon: Lamp, key: "4", tip: "Place and move decorations (4)" },
];

function Badge({ n, tone = "pink" }: { n: number; tone?: "pink" | "gold" }) {
  if (!n) return null;
  return (
    <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full border-2 border-forest px-1 text-[0.65rem] font-extrabold" style={{ background: tone === "gold" ? "#F2C14E" : "#E9A39B" }}>
      {n}
    </span>
  );
}

export function LeftToolbar() {
  const tool = useUIStore((s) => s.tool);
  const highlight = useUIStore((s) => s.highlight);
  const plants = useGardenStore((s) => s.plants);
  const now = useNow(1000);
  const ready = Object.values(plants).filter((p) => isReady(p, now)).length;
  return (
    <nav aria-label="Garden tools" className="order-3 flex shrink-0 items-center justify-center gap-2 px-2 py-1.5 sm:order-1 sm:flex-col sm:justify-start sm:py-2 sm:pl-3" >
      {TOOLS.map((t) => (
        <button key={t.id} className={`tool-btn ${highlight === `tool-${t.id}` ? "hl" : ""}`} aria-pressed={tool === t.id} title={t.tip} aria-label={t.tip} onClick={() => selectTool(t.id)}>
          <t.icon size={24} strokeWidth={2.4} />
          <span>{t.label}</span>
          {t.id === "harvest" && <Badge n={ready} tone="gold" />}
        </button>
      ))}
    </nav>
  );
}

const CORE_NAV: { id: Exclude<ModalId, null>; label: string; icon: typeof Store }[] = [
  { id: "shop", label: "Shop", icon: Store },
  { id: "inventory", label: "Bag", icon: Backpack },
  { id: "journal", label: "Journal", icon: BookOpen },
  { id: "quests", label: "Quests", icon: ScrollText },
  { id: "map", label: "Map", icon: MapIcon },
  { id: "settings", label: "Settings", icon: Settings },
];

const FEATURE_NAV: { id: Exclude<ModalId, null>; label: string; icon: typeof Store }[] = [
  { id: "breeding", label: "Breeding", icon: FlaskConical },
  { id: "pets", label: "Pets", icon: PawPrint },
  { id: "greenhouse", label: "Greenhouse", icon: Lamp },
  { id: "wardrobe", label: "Wardrobe", icon: Shirt },
  { id: "cottage", label: "Cottage", icon: BedDouble },
  { id: "explore", label: "Explore", icon: Compass },
  { id: "photo", label: "Photos", icon: Camera },
  { id: "pond", label: "Pond", icon: Fish },
  { id: "workshop", label: "Workshop", icon: Scissors },
  { id: "story", label: "Story", icon: ScrollText },
];

export function RightNav() {
  const open = useUIStore((s) => s.openModal);
  const highlight = useUIStore((s) => s.highlight);
  const [moreOpen, setMoreOpen] = useState(false);
  const claimable = useGameStore((s) => s.progress.daily.filter((q) => !q.claimed && q.progress >= q.target).length);

  const openFeature = (id: Exclude<ModalId, null>) => {
    setMoreOpen(false);
    playSfx("click");
    open(id);
  };

  return (
    <nav aria-label="Game menus" className="relative order-1 flex shrink-0 items-center justify-center gap-1.5 px-2 py-1.5 sm:order-3 sm:flex-col sm:justify-start sm:gap-2 sm:py-2 sm:pr-3">
      <div className="flex max-w-[calc(100vw-16px)] items-center gap-1.5 overflow-x-auto sm:max-h-[calc(100dvh-110px)] sm:flex-col sm:overflow-y-auto sm:overflow-x-visible">
        {CORE_NAV.map((n) => (
          <button key={n.id} className={`tool-btn shrink-0 ${highlight === `nav-${n.id}` ? "hl" : ""}`} title={n.label} aria-label={n.label} onClick={() => { playSfx("click"); open(n.id); }}>
            <n.icon size={22} strokeWidth={2.4} />
            <span>{n.label}</span>
            {n.id === "quests" && <Badge n={claimable} />}
          </button>
        ))}

        <button
          className={`tool-btn shrink-0 ${moreOpen ? "!bg-sage" : ""}`}
          title="More garden features"
          aria-label="More garden features"
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen((open) => !open)}
        >
          <LayoutGrid size={22} strokeWidth={2.4} />
          <span>More</span>
        </button>
      </div>

      {moreOpen && (
        <div className="paper absolute bottom-full left-1/2 z-50 mb-2 w-[min(360px,calc(100vw-16px))] -translate-x-1/2 p-3 shadow-lg sm:bottom-auto sm:left-auto sm:right-full sm:top-0 sm:mr-2 sm:w-[320px] sm:translate-x-0">
          <div className="mb-2 flex items-center justify-between">
            <p className="font-display text-lg font-extrabold text-forest">Garden Features</p>
            <button className="btn btn-sm btn-warm" onClick={() => setMoreOpen(false)}>Close</button>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-3">
            {FEATURE_NAV.map((n) => (
              <button
                key={n.id}
                className="flex min-h-[78px] flex-col items-center justify-center gap-1 rounded-xl border-2 border-forest/50 bg-warm px-1 py-2 text-center text-xs font-extrabold text-forest transition hover:-translate-y-0.5 hover:bg-sage/50"
                title={n.label}
                aria-label={n.label}
                onClick={() => openFeature(n.id)}
              >
                <n.icon size={22} strokeWidth={2.4} />
                <span className="leading-tight">{n.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
