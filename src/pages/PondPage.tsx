import { useState } from "react";
import { Droplets, Fish, Lock, Sparkles } from "lucide-react";
import { Modal, Tabs } from "../components/common/Modal";
import { CoinIcon, PetalIcon, Price, RarityBadge } from "../components/common/Icons";
import { AQUATIC_MAP, AQUATIC_SPECIES, POND_DECOS, POND_UNLOCK } from "../game/data/worldFeatures";
import { addPondCreature, buyPondDeco, feedPond, unlockPond } from "../services/worldServices";
import { useFeatureStore } from "../store/featureStore";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";

export default function PondPage() {
  const close = useUIStore((s) => s.closeModal);
  const pond = useFeatureStore((s) => s.pond);
  const player = useGameStore((s) => s.player);
  const discovered = useGameStore((s) => s.progress.discoveredAquatic);
  const pondDecos = useGameStore((s) => s.inventory.pondDecos);
  const flakes = useGameStore((s) => s.inventory.materials.fish_flakes ?? 0);
  const [tab, setTab] = useState<"pond" | "species" | "decor">("pond");

  if (!pond.unlocked) {
    return (
      <Modal title="Mini Pond" icon={<Fish size={22} />} onClose={close}>
        <div className="paper-soft mx-auto max-w-md p-6 text-center">
          <p className="text-5xl mb-2">🪷</p>
          <h3 className="font-display text-3xl font-extrabold text-forest">Restore the Mini Pond</h3>
          <p className="mt-2 text-sm font-semibold opacity-85">
            Create a tranquil water garden with Sunny Goldfish, Calico Koi, hopping Clover Frogs, floating water lilies, and dragonflies!
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <span className="chip"><CoinIcon size={18} /> {POND_UNLOCK.costCoins}</span>
          </div>
          <button
            className="btn btn-sky btn-lg mt-5 w-full"
            disabled={player.level < POND_UNLOCK.level || player.coins < POND_UNLOCK.costCoins}
            onClick={unlockPond}
          >
            {player.level < POND_UNLOCK.level
              ? <><Lock size={18} /> Reach level {POND_UNLOCK.level}</>
              : player.coins < POND_UNLOCK.costCoins
                ? <><Lock size={18} /> Need {POND_UNLOCK.costCoins} coins</>
                : "Unlock Mini Pond"}
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      title="Mini Pond"
      icon={<Fish size={22} />}
      onClose={close}
      wide
      headerExtra={
        <div className="hidden items-center gap-2 sm:flex">
          <span className="chip"><CoinIcon size={18} /> {player.coins}</span>
          <span className="chip">🫧 {flakes} Flakes</span>
        </div>
      }
    >
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "pond", label: "My Pond", icon: <Droplets size={16} /> },
          { id: "species", label: `Aquatic Species (${discovered.length}/${AQUATIC_SPECIES.length})`, icon: <Fish size={16} /> },
          { id: "decor", label: "Pond Decor", icon: <Sparkles size={16} /> },
        ]}
      />

      {tab === "pond" && (
        <div className="flex flex-col gap-3">
          {/* Interactive animated pond scene */}
          <div className="relative h-72 w-full overflow-hidden rounded-[36px] border-[4px] border-forest bg-gradient-to-br from-[#9ECBD9] via-[#78AFC4] to-[#5B93A9] shadow-inner">
            {/* Soft stone rim */}
            <div className="pointer-events-none absolute inset-0 rounded-[32px] border-[10px] border-[#96B88D]/50" />

            {/* Lily pads */}
            {Array.from({ length: pond.lilyPads }).map((_, i) => (
              <div
                key={i}
                className="absolute h-10 w-12 rounded-full border-2 border-[#4B7043] bg-[#7FB069] shadow-sm float-y"
                style={{
                  left: `${12 + (i * 15) % 72}%`,
                  top: `${22 + (i * 23) % 52}%`,
                  animationDelay: `${i * 0.4}s`,
                  clipPath: "polygon(0 0, 100% 0, 100% 100%, 55% 100%, 50% 55%, 42% 100%, 0 100%)",
                }}
              />
            ))}

            {/* Placed pond decorations */}
            {pondDecos.map((id, i) => {
              const d = POND_DECOS.find((x) => x.id === id);
              if (!d) return null;
              return (
                <span key={id} className="absolute text-3xl drop-shadow" style={{ left: `${8 + i * 22}%`, top: i % 2 ? "6%" : "82%" }} title={d.name}>
                  {d.emoji}
                </span>
              );
            })}

            {/* Animated creatures */}
            {pond.creatures.map((c, idx) => {
              const sp = AQUATIC_MAP[c.speciesId];
              if (!sp) return null;
              return (
                <div
                  key={c.id}
                  className="absolute -translate-x-1/2 -translate-y-1/2 select-none text-3xl drop-shadow transition-all duration-1000"
                  style={{
                    left: `${c.x}%`,
                    top: `${c.y}%`,
                    animation: `float-y ${sp.kind === "frog" ? 1.8 : 3.2 + (idx % 3) * 0.5}s ease-in-out infinite`,
                  }}
                  title={`${c.name} (${c.happiness}% happy)`}
                >
                  {sp.emoji}
                </div>
              );
            })}

            {!pond.creatures.length && (
              <p className="absolute inset-0 grid place-items-center font-hand text-2xl font-bold text-warm">
                Add fish or frogs from the Species tab!
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-forest">
              {pond.creatures.length} creatures living happily · {pond.lilyPads} lily pads
            </p>
            <button className="btn btn-sky" onClick={feedPond}>
              🫧 Feed Fish {flakes > 0 ? "(Flakes)" : "(Petals)"}
            </button>
          </div>
        </div>
      )}

      {tab === "species" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {AQUATIC_SPECIES.map((sp) => {
            const found = discovered.includes(sp.id);
            return (
              <article key={sp.id} className="paper-soft flex flex-col gap-2 p-3.5">
                <div className="flex items-center gap-3">
                  <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-forest text-3xl" style={{ background: sp.color + "66" }}>
                    {sp.emoji}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-extrabold leading-tight text-forest">{sp.name}</h3>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      <RarityBadge rarity={sp.rarity} />
                      {found && <span className="text-[0.65rem] font-extrabold text-forest">Discovered</span>}
                    </div>
                  </div>
                </div>
                <p className="text-xs font-semibold opacity-90">{sp.desc}</p>
                <div className="mt-auto flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2 text-xs font-extrabold">
                    <Price amount={sp.costCoins} currency="coins" size={14} />
                    {sp.costPetals > 0 && <Price amount={sp.costPetals} currency="petals" size={14} />}
                  </div>
                  <button className="btn btn-sm btn-sky" onClick={() => addPondCreature(sp.id)}>Add</button>
                </div>
              </article>
            );
          })}
          <div className="col-span-full flex justify-center">
            <span className="chip"><PetalIcon size={16} /> {player.petals} Petals available</span>
          </div>
        </div>
      )}

      {tab === "decor" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {POND_DECOS.map((d) => {
            const own = pondDecos.includes(d.id);
            return (
              <article key={d.id} className="paper-soft flex items-center gap-3 p-4">
                <span className="grid h-14 w-14 place-items-center rounded-2xl border-2 border-forest bg-cream text-3xl">{d.emoji}</span>
                <div className="flex-1">
                  <h3 className="font-display text-lg font-extrabold text-forest">{d.name}</h3>
                  {!own && <Price amount={d.price} currency={d.currency} size={14} />}
                </div>
                {own ? (
                  <span className="btn btn-sm btn-sage cursor-default !shadow-none">Placed ✓</span>
                ) : (
                  <button className="btn btn-sm btn-sage" onClick={() => buyPondDeco(d.id)}>Buy</button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </Modal>
  );
}
