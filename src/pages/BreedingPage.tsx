import { useState } from "react";
import { FlaskConical, HelpCircle, Lock, Sparkles, Timer } from "lucide-react";
import { Modal } from "../components/common/Modal";
import { Art } from "../components/common/Art";
import { CoinIcon, RarityBadge } from "../components/common/Icons";
import { FLOWER_MAP } from "../game/data/flowers";
import { HYBRID_RECIPES } from "../game/data/floraFeatures";
import { canStartBreeding, claimBreedingSlot, startBreeding } from "../services/floraServices";
import { useGameStore } from "../store/gameStore";
import { useFeatureStore } from "../store/featureStore";
import { useUIStore } from "../store/uiStore";
import { useNow } from "../hooks/useNow";
import { formatDuration } from "../game/utils/helpers";
import { playSfx } from "../services/audio";

export default function BreedingPage() {
  const close = useUIStore((s) => s.closeModal);
  const flowers = useGameStore((s) => s.inventory.flowers);
  const pollen = useGameStore((s) => s.inventory.materials.golden_pollen ?? 0);
  const coins = useGameStore((s) => s.player.coins);
  const discovered = useGameStore((s) => s.progress.discoveredHybrids);
  const slots = useFeatureStore((s) => s.breedingSlots);
  const now = useNow(500);

  const [parentA, setParentA] = useState<string>("");
  const [parentB, setParentB] = useState<string>("");
  const [reveal, setReveal] = useState<{ flowerId: string; isNew: boolean; petals: number; coins: number } | null>(null);

  const available = Object.keys(flowers).filter((k) => flowers[k] > 0 && FLOWER_MAP[k]);
  const check = canStartBreeding(parentA, parentB);

  const pickFlower = (id: string) => {
    playSfx("click");
    if (parentA === id) { setParentA(""); return; }
    if (parentB === id) { setParentB(""); return; }
    if (!parentA) setParentA(id);
    else setParentB(id);
  };

  return (
    <Modal
      title="Breeding Station"
      icon={<FlaskConical size={22} />}
      onClose={close}
      wide
      headerExtra={
        <div className="hidden items-center gap-2 sm:flex">
          <span className="chip"><CoinIcon size={18} /> {coins}</span>
          <span className="chip">✨ {pollen} Pollen</span>
        </div>
      }
    >
      {reveal && (
        <div className="mb-4 rounded-3xl border-[3px] border-forest bg-cream p-5 text-center shadow-lg">
          <p className="font-hand text-2xl font-bold text-earth">{reveal.isNew ? "A brand new hybrid bloomed!" : "Another lovely bloom!"}</p>
          <div className="mx-auto my-2 grid h-28 w-28 place-items-center rounded-full border-2 border-forest bg-warm">
            <Art kind="flower" id={reveal.flowerId} size={96} />
          </div>
          <h3 className="font-display text-3xl font-extrabold text-forest">{FLOWER_MAP[reveal.flowerId]?.name}</h3>
          <div className="mt-1"><RarityBadge rarity={FLOWER_MAP[reveal.flowerId].rarity} /></div>
          <p className="mt-2 text-sm font-bold">+{reveal.coins} coins · +{reveal.petals} petals · +1 flower &amp; +1 seed added to bag</p>
          <button className="btn btn-sage mt-3" onClick={() => setReveal(null)}>Wonderful!</button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        {/* Mixer */}
        <section className="paper-soft p-4">
          <h3 className="font-display text-xl font-extrabold text-forest">Crossbreed Two Flowers</h3>
          <p className="text-xs font-semibold opacity-80">Select two harvested flowers below to discover a new hybrid variety.</p>

          <div className="my-4 flex items-center justify-center gap-3 sm:gap-5">
            {[
              { id: parentA, label: "Parent A", clear: () => setParentA("") },
              { id: parentB, label: "Parent B", clear: () => setParentB("") },
            ].map((slot, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <button
                  onClick={slot.clear}
                  className="grid h-24 w-24 place-items-center rounded-3xl border-[2.5px] border-dashed border-forest bg-warm transition hover:scale-105"
                  title={slot.id ? "Tap to clear" : slot.label}
                >
                  {slot.id ? <Art kind="flower" id={slot.id} size={76} /> : <span className="text-xs font-extrabold opacity-60">{slot.label}</span>}
                </button>
                {idx === 0 && <span className="font-display text-3xl font-extrabold text-forest">+</span>}
              </div>
            ))}
          </div>

          <div className="mb-3 text-center">
            <button
              className="btn btn-sage"
              disabled={!check.ok}
              onClick={() => {
                const res = startBreeding(parentA, parentB);
                if (res) { setParentA(""); setParentB(""); }
              }}
            >
              <Sparkles size={18} /> Crossbreed Flowers
            </button>
            {parentA && parentB && !check.ok && (
              <p className="mt-2 text-xs font-bold text-[#9c453c]">{check.reason}</p>
            )}
          </div>

          <h4 className="mb-2 mt-4 text-sm font-extrabold text-forest">Your Harvested Flowers</h4>
          {available.length ? (
            <div className="flex flex-wrap gap-2">
              {available.map((id) => {
                const picked = parentA === id || parentB === id;
                return (
                  <button
                    key={id}
                    onClick={() => pickFlower(id)}
                    className={`flex items-center gap-1.5 rounded-2xl border-2 border-forest px-2 py-1 text-xs font-extrabold transition ${picked ? "bg-sage -translate-y-0.5" : "bg-warm hover:-translate-y-0.5"}`}
                  >
                    <Art kind="flower" id={id} size={32} />
                    <span>{FLOWER_MAP[id].name}</span>
                    <span className="opacity-70">×{flowers[id]}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="rounded-2xl border-2 border-dashed border-forest/40 p-4 text-center text-xs font-bold opacity-75">
              Harvest flowers from your garden first to use them in crossbreeding!
            </p>
          )}
        </section>

        {/* Active Pots + Recipe Book */}
        <div className="flex flex-col gap-3">
          <section className="paper-soft p-4">
            <h3 className="font-display text-lg font-extrabold text-forest">Active Hybrid Pots ({slots.length}/3)</h3>
            {slots.length ? (
              <div className="mt-2 flex flex-col gap-2">
                {slots.map((s) => {
                  const pct = Math.min(100, ((now - s.startedAt) / s.durationMs) * 100);
                  const done = now >= s.startedAt + s.durationMs;
                  return (
                    <div key={s.id} className="flex items-center gap-3 rounded-2xl border-2 border-forest/50 bg-warm p-2.5">
                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-forest/40 bg-cream">
                        {done ? <Art kind="flower" id={s.resultId} size={40} /> : <Timer size={22} className="text-forest animate-pulse" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-extrabold">{FLOWER_MAP[s.parentA]?.name} + {FLOWER_MAP[s.parentB]?.name}</p>
                        <div className="mt-1 h-2.5 overflow-hidden rounded-full border border-forest bg-[#e9e2cf]">
                          <div className={`h-full transition-[width] ${done ? "bg-[#F2C14E]" : "bg-lav"}`} style={{ width: `${pct}%`, backgroundColor: done ? "#F2C14E" : "#B79BDB" }} />
                        </div>
                        <p className="mt-0.5 text-xs font-bold opacity-75">{done ? "Ready to reveal!" : `Blooming in ${formatDuration(s.startedAt + s.durationMs - now)}`}</p>
                      </div>
                      {done && (
                        <button className="btn btn-sm btn-sage" onClick={() => {
                          const r = claimBreedingSlot(s.id);
                          if (r) setReveal(r);
                        }}>Reveal!</button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-2 text-xs font-bold opacity-70">No active pots yet. Combine two compatible flowers on the left!</p>
            )}
          </section>

          <section className="paper-soft p-4">
            <h3 className="font-display text-lg font-extrabold text-forest">Hybrid Almanac ({discovered.length}/{HYBRID_RECIPES.length})</h3>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {HYBRID_RECIPES.map((r) => {
                const found = discovered.includes(r.resultId);
                const def = FLOWER_MAP[r.resultId];
                const masked = r.hidden && !found;
                return (
                  <div key={r.id} className="flex items-center gap-2 rounded-xl border border-forest/40 bg-warm p-2">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cream/60">
                      {masked ? <HelpCircle size={20} className="opacity-45" /> : <Art kind="flower" id={r.resultId} size={38} silhouette={!found} />}
                    </div>
                    <div className="min-w-0 flex-1 text-xs">
                      <p className="truncate font-extrabold text-forest flex items-center gap-1">
                        {masked ? "Hidden Hybrid" : def.name}
                        {masked && <Lock size={11} className="opacity-60" />}
                      </p>
                      <p className="truncate font-semibold opacity-75">
                        {masked ? r.hint : `${FLOWER_MAP[r.parentA].name} + ${FLOWER_MAP[r.parentB].name}`}
                      </p>
                      <p className="text-[0.65rem] font-bold text-earth">
                        {r.coinCost}c{r.pollenCost ? ` · ${r.pollenCost} ✨` : ""} · {r.durationSec}s
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </Modal>
  );
}
