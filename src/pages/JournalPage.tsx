import { useState } from "react";
import { BookOpen, Clock, Coins, Eye, HelpCircle, Package } from "lucide-react";
import { Modal } from "../components/common/Modal";
import { Art } from "../components/common/Art";
import { RarityBadge } from "../components/common/Icons";
import { FLOWERS, RARITY_META } from "../game/data/flowers";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";
import { formatSeconds } from "../game/utils/helpers";
import { playSfx } from "../services/audio";

export default function JournalPage() {
  const close = useUIStore((s) => s.closeModal);
  const journal = useGameStore((s) => s.progress.journal);
  const level = useGameStore((s) => s.player.level);
  const [sel, setSel] = useState(FLOWERS[0].id);
  const discovered = FLOWERS.filter((f) => journal[f.id]).length;
  const f = FLOWERS.find((x) => x.id === sel)!;
  const known = !!journal[f.id];
  const entry = journal[f.id];

  return (
    <Modal title="Flower Journal" icon={<BookOpen size={22} />} onClose={close} wide
      headerExtra={<span className="chip hidden sm:inline-flex"><Eye size={16} /> {discovered} / {FLOWERS.length}</span>}>
      <div className="mb-3">
        <div className="mb-1 flex items-center justify-between text-sm font-extrabold">
          <span>Collection progress</span><span>{discovered} of {FLOWERS.length} discovered</span>
        </div>
        <div className="h-4 overflow-hidden rounded-full border-2 border-forest bg-[#e9e2cf]" role="progressbar" aria-valuenow={discovered} aria-valuemax={FLOWERS.length}>
          <div className="h-full rounded-full bg-blush transition-[width] duration-700" style={{ width: `${(discovered / FLOWERS.length) * 100}%` }} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.05fr]">
        {/* left page: entries */}
        <div className="paper-soft p-3">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
            {FLOWERS.map((fl) => {
              const k = !!journal[fl.id];
              return (
                <button key={fl.id} onClick={() => { playSfx("click"); setSel(fl.id); }} aria-pressed={sel === fl.id}
                  className={`flex flex-col items-center rounded-2xl border-2 p-2 text-center transition hover:-translate-y-0.5 ${sel === fl.id ? "border-forest bg-sage/70" : "border-forest/40 bg-warm"}`}>
                  <Art kind="flower" id={fl.id} size={72} silhouette={!k} />
                  <span className="mt-1 text-sm font-extrabold leading-tight">{k ? fl.name : "???"}</span>
                  <span className="mt-0.5"><RarityBadge rarity={fl.rarity} /></span>
                </button>
              );
            })}
          </div>
        </div>

        {/* right page: detail */}
        <div className="paper-soft p-4" style={{ backgroundImage: "repeating-linear-gradient(transparent 0 27px, rgba(145,185,198,.25) 27px 28px)" }}>
          <div className="flex items-start gap-4">
            <div className="grid h-32 w-32 shrink-0 place-items-center rounded-3xl border-2 border-forest bg-warm">
              <Art kind="flower" id={f.id} size={116} silhouette={!known} />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-2xl font-extrabold leading-tight text-forest">{known ? f.name : "Undiscovered flower"}</h3>
              <div className="mt-1"><RarityBadge rarity={f.rarity} /></div>
              <p className="mt-2 font-hand text-xl font-bold leading-tight text-earth">{known ? f.description : "Harvest this flower once to reveal its secrets."}</p>
            </div>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-2 text-sm font-bold">
            <div className="chip !rounded-2xl !px-3 !py-2"><Clock size={16} /><div><dt className="text-[0.65rem] uppercase opacity-70">Growth time</dt><dd>{known ? formatSeconds(f.growSec) : "???"}</dd></div></div>
            <div className="chip !rounded-2xl !px-3 !py-2"><Coins size={16} /><div><dt className="text-[0.65rem] uppercase opacity-70">Selling price</dt><dd>{known ? `${f.sellPrice} coins` : "???"}</dd></div></div>
            <div className="chip !rounded-2xl !px-3 !py-2"><Package size={16} /><div><dt className="text-[0.65rem] uppercase opacity-70">Harvested</dt><dd>{known ? `${entry.harvested}×` : "0"}</dd></div></div>
            <div className="chip !rounded-2xl !px-3 !py-2"><HelpCircle size={16} /><div><dt className="text-[0.65rem] uppercase opacity-70">Discovery</dt><dd>{known ? new Date(entry.discoveredAt).toLocaleDateString() : "Not yet"}</dd></div></div>
          </dl>
          {!known && (
            <p className="mt-3 rounded-xl bg-cream/80 p-2.5 text-sm font-bold">
              Hint: {f.source === "hybrid"
                ? "Crossbreed compatible parent flowers at the Breeding Station to discover this hybrid!"
                : f.source === "greenhouse"
                ? "Cultivate this exclusive seed inside the Greenhouse!"
                : f.unlockLevel > level
                ? `Its seeds appear in the Shop at level ${f.unlockLevel}.`
                : `Its seeds are sold in the Shop for ${f.seedCost} ${f.currency}.`} Discovering it awards {RARITY_META[f.rarity].discoveryPetals} petals and 20 XP.
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}
