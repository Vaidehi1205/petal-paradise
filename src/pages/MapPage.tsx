import { Lock, Map as MapIcon, Unlock, FlaskConical, PawPrint, Home, Shirt, BedDouble, Compass, Camera, Waves, Flower2, ScrollText } from "lucide-react";
import { Modal } from "../components/common/Modal";
import { CoinIcon, PetalIcon } from "../components/common/Icons";
import { AREAS, TILES, areaPlotCount, type AreaDef } from "../game/data/map";
import { GRID_COLS, GRID_ROWS } from "../game/data/config";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";
import { areaStatus, unlockArea } from "../services/expansion";
import type { ModalId } from "../store/uiStore";

const FEATURE_DESTINATIONS: { id: ModalId; label: string; icon: typeof FlaskConical; emoji: string }[] = [
  { id: "breeding", label: "Breeding Station", icon: FlaskConical, emoji: "🌸" },
  { id: "pets", label: "Adoption Center", icon: PawPrint, emoji: "🐾" },
  { id: "greenhouse", label: "Greenhouse", icon: Home, emoji: "🌿" },
  { id: "wardrobe", label: "Wardrobe", icon: Shirt, emoji: "🧵" },
  { id: "cottage", label: "Tiny Cottage", icon: BedDouble, emoji: "🛋️" },
  { id: "explore", label: "Secret Garden", icon: Compass, emoji: "🗺️" },
  { id: "photo", label: "Photo Studio", icon: Camera, emoji: "📷" },
  { id: "pond", label: "Garden Pond", icon: Waves, emoji: "🐟" },
  { id: "workshop", label: "Flower Workshop", icon: Flower2, emoji: "💐" },
  { id: "story", label: "Storybook", icon: ScrollText, emoji: "📖" },
];

const KIND_COLOR: Record<string, string> = {
  grass: "#C9E0BF", path: "#EBDAAB", fence: "#B78D70", tree: "#6F9A68", bush: "#8DB884", rock: "#B5AEA3", water: "#91B9C6", soil: "#B58A6B",
};

function MiniMap({ unlocked }: { unlocked: string[] }) {
  const C = 30;
  return (
    <svg viewBox={`0 0 ${GRID_COLS * C} ${GRID_ROWS * C}`} className="w-full rounded-2xl border-[3px] border-forest bg-sage" role="img" aria-label="Garden map">
      {TILES.map((row, r) => row.map((t, c) => {
        const area = t.area ? AREAS.find((a) => a.id === t.area)! : null;
        const open = !area || unlocked.includes(area.id);
        const fill = t.kind === "soil" ? (open ? area!.color : "#9DBE95") : KIND_COLOR[t.kind];
        return (
          <g key={`${c}-${r}`}>
            <rect x={c * C + 1} y={r * C + 1} width={C - 2} height={C - 2} rx={t.kind === "tree" || t.kind === "bush" ? 12 : 6} fill={fill} stroke={t.kind === "soil" ? "#536B50" : "rgba(83,107,80,.25)"} strokeWidth={t.kind === "soil" ? 1.5 : 1} opacity={t.kind === "soil" && !open ? 0.7 : 1} />
            {t.kind === "soil" && !open && <text x={c * C + C / 2} y={r * C + C / 2 + 4} textAnchor="middle" fontSize="12">🔒</text>}
            {t.kind === "soil" && open && <circle cx={c * C + C / 2} cy={r * C + C / 2} r="3.5" fill="#6e4d37" opacity=".55" />}
          </g>
        );
      }))}
    </svg>
  );
}

function AreaCard({ a }: { a: AreaDef }) {
  useGameStore((s) => s.player);
  const status = areaStatus(a.id);
  const plots = areaPlotCount(a.id);
  return (
    <article className="paper-soft flex flex-col gap-2 p-3" style={{ borderColor: status === "unlocked" ? "#536B50" : undefined }}>
      <div className="flex items-center gap-2">
        <span className="h-6 w-6 shrink-0 rounded-full border-2 border-forest" style={{ background: a.color }} />
        <h3 className="font-display text-lg font-extrabold leading-tight text-forest">{a.name}</h3>
        {status === "unlocked" ? <Unlock size={18} className="ml-auto shrink-0 text-forest" /> : <Lock size={18} className="ml-auto shrink-0 opacity-60" />}
      </div>
      <p className="text-xs font-semibold leading-snug opacity-90">{a.description}</p>
      <p className="text-xs font-extrabold text-earth">{plots} plantable plots</p>
      {status === "unlocked" ? (
        <span className="btn btn-sm btn-sage cursor-default !shadow-none">Unlocked ✓</span>
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5 text-sm">
            <span className={`chip !py-0.5 ${status === "locked-level" ? "!bg-[#F6D2C8]" : ""}`}>Level {a.unlockLevel}</span>
            {a.costCoins > 0 && <span className="chip !py-0.5"><CoinIcon size={16} /> {a.costCoins}</span>}
            {a.costPetals > 0 && <span className="chip !py-0.5"><PetalIcon size={16} /> {a.costPetals}</span>}
          </div>
          <button className="btn btn-sm btn-sage" disabled={status !== "affordable"} onClick={() => unlockArea(a.id)}>
            {status === "locked-level" ? `Reach level ${a.unlockLevel}` : status === "too-expensive" ? "Can't afford yet" : "Unlock area"}
          </button>
        </>
      )}
    </article>
  );
}

export default function MapPage() {
  const close = useUIStore((s) => s.closeModal);
  const openModal = useUIStore((s) => s.openModal);
  const unlocked = useGameStore((s) => s.progress.unlockedAreas);
  return (
    <Modal title="Garden Map" icon={<MapIcon size={22} />} onClose={close} wide>
      <div className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <MiniMap unlocked={unlocked} />
          <p className="mt-2 text-center font-hand text-xl font-bold text-earth">{unlocked.length} of {AREAS.length} areas unlocked</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {AREAS.map((a) => <AreaCard key={a.id} a={a} />)}
        </div>
      </div>
      <section className="mt-5 border-t-2 border-dashed border-forest/30 pt-4">
        <h3 className="mb-3 font-display text-xl font-extrabold text-forest">Garden Destinations</h3>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {FEATURE_DESTINATIONS.map(({ id, label, emoji }) => (
            <button
              key={label}
              className="paper-soft flex items-center gap-2 px-3 py-2 text-left transition hover:-translate-y-0.5"
              onClick={() => openModal(id)}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-forest/40 bg-cream text-xl">{emoji}</span>
              <span className="text-xs font-extrabold text-forest">{label}</span>
            </button>
          ))}
        </div>
      </section>
    </Modal>
  );
}
