import { useState } from "react";
import { Droplets, Home, Lock, Sparkles, Sun, Thermometer } from "lucide-react";
import { Modal } from "../components/common/Modal";
import { Art } from "../components/common/Art";
import { CoinIcon, PetalIcon, Price, RarityBadge } from "../components/common/Icons";
import { FLOWER_MAP, GREENHOUSE_FLOWERS } from "../game/data/flowers";
import { GREENHOUSE_BEDS, GREENHOUSE_TOOLS, GREENHOUSE_UNLOCK } from "../game/data/floraFeatures";
import {
  applyGreenhouseTool,
  buyGreenhouseSeed,
  fertilizeGreenhouseBed,
  greenhouseEnvScore,
  greenhouseProgress,
  harvestGreenhouseBed,
  plantGreenhouseBed,
  unlockGreenhouse,
} from "../services/floraServices";
import { useFeatureStore } from "../store/featureStore";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";
import { useNow } from "../hooks/useNow";

export default function GreenhousePage() {
  const close = useUIStore((s) => s.closeModal);
  const gh = useFeatureStore((s) => s.greenhouse);
  const player = useGameStore((s) => s.player);
  const seeds = useGameStore((s) => s.inventory.seeds);
  const materials = useGameStore((s) => s.inventory.materials);
  const now = useNow(500);
  const [selectedSeed, setSelectedSeed] = useState(GREENHOUSE_FLOWERS[0].id);

  if (!gh.unlocked) {
    return (
      <Modal title="Glass Greenhouse" icon={<Home size={22} />} onClose={close}>
        <div className="paper-soft mx-auto max-w-md p-6 text-center">
          <div className="mx-auto mb-3 grid h-24 w-24 place-items-center rounded-full border-[3px] border-forest bg-sage/50 text-5xl">
            🌿
          </div>
          <h3 className="font-display text-3xl font-extrabold text-forest">Restore the Greenhouse</h3>
          <p className="mt-2 text-sm font-semibold opacity-85">
            Unlock a sunlit conservatory with climate control, 6 planting beds, and exclusive rare blooms like Crystal Rose, Star Lily, and Golden Orchid!
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <span className="chip">Level {GREENHOUSE_UNLOCK.level}</span>
            <span className="chip"><CoinIcon size={18} /> {GREENHOUSE_UNLOCK.costCoins}</span>
          </div>
          <button
            className="btn btn-sage btn-lg mt-5 w-full"
            disabled={player.level < GREENHOUSE_UNLOCK.level || player.coins < GREENHOUSE_UNLOCK.costCoins}
            onClick={unlockGreenhouse}
          >
            {player.level < GREENHOUSE_UNLOCK.level
              ? <><Lock size={18} /> Reach level {GREENHOUSE_UNLOCK.level}</>
              : "Restore Greenhouse"}
          </button>
        </div>
      </Modal>
    );
  }

  const gauge = (label: string, val: string, pct: number, color: string, icon: React.ReactNode) => (
    <div className="rounded-2xl border-2 border-forest/50 bg-warm p-2.5">
      <div className="flex items-center justify-between text-xs font-extrabold">
        <span className="flex items-center gap-1">{icon}{label}</span>
        <span>{val}</span>
      </div>
      <div className="mt-1.5 h-3 overflow-hidden rounded-full border border-forest bg-[#e9e2cf]">
        <div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: color }} />
      </div>
    </div>
  );

  return (
    <Modal
      title="Glass Greenhouse"
      icon={<Home size={22} />}
      onClose={close}
      wide
      headerExtra={
        <div className="hidden items-center gap-2 sm:flex">
          <span className="chip"><CoinIcon size={18} /> {player.coins}</span>
          <span className="chip"><PetalIcon size={18} /> {player.petals}</span>
        </div>
      }
    >
      {/* Environment panel */}
      <section className="paper-soft mb-4 p-3">
        <div className="grid gap-2.5 sm:grid-cols-3">
          {gauge("Temperature", `${Math.round(gh.temp)}°C`, ((gh.temp - 12) / 20) * 100, "#E9A39B", <Thermometer size={14} />)}
          {gauge("Moisture", `${Math.round(gh.moisture)}%`, gh.moisture, "#91B9C6", <Droplets size={14} />)}
          {gauge("Sunlight", `${Math.round(gh.light)}%`, gh.light, "#F2C84B", <Sun size={14} />)}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {GREENHOUSE_TOOLS.map((t) => (
            <button key={t.id} className="btn btn-sm btn-warm" onClick={() => applyGreenhouseTool(t.id)} title={t.desc}>
              {t.name}
            </button>
          ))}
          <span className="ml-auto flex items-center gap-2 text-xs font-extrabold text-earth">
            🌿 {materials.rich_fertilizer ?? 0} Fertilizer · 💫 {materials.star_compost ?? 0} Compost
          </span>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        {/* Beds */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {GREENHOUSE_BEDS.map((bedId) => {
            const p = gh.beds[bedId];
            if (!p) {
              return (
                <div key={bedId} className="paper-soft flex min-h-[158px] flex-col items-center justify-center gap-2 p-3 text-center" style={{ background: "#EFE3CE" }}>
                  <span className="text-2xl opacity-55">🪴</span>
                  <p className="text-xs font-bold opacity-75">Empty glasshouse bed</p>
                  <button
                    className="btn btn-sm btn-sage"
                    disabled={(seeds[selectedSeed] ?? 0) < 1}
                    onClick={() => plantGreenhouseBed(bedId, selectedSeed)}
                  >
                    Plant {FLOWER_MAP[selectedSeed]?.name.split(" ")[0]}
                  </button>
                </div>
              );
            }
            const def = FLOWER_MAP[p.flowerId];
            const prog = greenhouseProgress(p, now);
            const done = prog >= 1;
            const env = greenhouseEnvScore(p.flowerId, gh.temp, gh.moisture, gh.light);
            return (
              <div key={bedId} className="paper-soft flex min-h-[158px] flex-col items-center gap-1 p-3 text-center">
                <Art kind="flower" id={def.id} size={64} />
                <p className="text-sm font-extrabold leading-tight text-forest">{def.name}</p>
                <span className="text-[0.68rem] font-bold text-earth">
                  {env >= 1.1 ? "✨ Thriving" : env < 0.85 ? "Needs care" : "Growing"} ({Math.round(env * 100)}%)
                </span>
                <div className="h-2.5 w-full overflow-hidden rounded-full border border-forest bg-[#e9e2cf]">
                  <div className="h-full transition-[width]" style={{ width: `${prog * 100}%`, background: done ? "#F2C14E" : "#89B87E" }} />
                </div>
                {done ? (
                  <button className="btn btn-sm btn-sage mt-1 w-full" onClick={() => harvestGreenhouseBed(bedId)}>Harvest!</button>
                ) : (
                  <div className="mt-1 flex gap-1">
                    <button className="btn btn-sm btn-warm !px-2" disabled={(materials.rich_fertilizer ?? 0) < 1} title="Organic Fertilizer (+25%)" onClick={() => fertilizeGreenhouseBed(bedId, "rich_fertilizer")}>🌿</button>
                    <button className="btn btn-sm btn-lav !px-2" disabled={(materials.star_compost ?? 0) < 1} title="Starlight Compost (+40%)" onClick={() => fertilizeGreenhouseBed(bedId, "star_compost")}>💫</button>
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* Rare Seed Counter */}
        <section className="paper-soft p-3">
          <h3 className="font-display text-lg font-extrabold text-forest flex items-center gap-1.5">
            <Sparkles size={18} /> Rare Greenhouse Seeds
          </h3>
          <p className="mb-2 text-xs font-semibold opacity-80">Select a seed to plant in empty beds or buy more below.</p>
          <div className="flex flex-col gap-2">
            {GREENHOUSE_FLOWERS.map((f) => {
              const active = selectedSeed === f.id;
              return (
                <div
                  key={f.id}
                  onClick={() => setSelectedSeed(f.id)}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-2xl border-2 p-2 transition ${active ? "border-forest bg-sage/60" : "border-forest/40 bg-warm"}`}
                >
                  <Art kind="seed" id={f.id} size={46} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold leading-tight">{f.name}</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                      <RarityBadge rarity={f.rarity} />
                      <span className="text-[0.68rem] font-bold">Owned: {seeds[f.id] ?? 0}</span>
                    </div>
                    {f.idealTemp && (
                      <p className="mt-0.5 text-[0.65rem] font-bold text-earth">
                        Ideal: {f.idealTemp[0]}-{f.idealTemp[1]}°C · {f.idealMoisture?.[0]}-{f.idealMoisture?.[1]}% mist · {f.idealLight?.[0]}-{f.idealLight?.[1]}% light
                      </p>
                    )}
                  </div>
                  <button
                    className="btn btn-sm btn-pink shrink-0"
                    onClick={(e) => { e.stopPropagation(); buyGreenhouseSeed(f.id); }}
                  >
                    <Price amount={f.seedCost} currency={f.currency} size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </Modal>
  );
}
