import { useState } from "react";
import { Armchair, Check, Lock, Sparkles, Sprout, Store, Wrench } from "lucide-react";
import { Modal, Tabs } from "../components/common/Modal";
import { Art } from "../components/common/Art";
import { CoinIcon, PetalIcon, Price, RarityBadge } from "../components/common/Icons";
import { SHOP_FLOWERS, type Currency, type Rarity } from "../game/data/flowers";
import { DECORATIONS, TOOLS } from "../game/data/items";
import { MATERIALS } from "../game/data/floraFeatures";
import { buyItem, type ShopCategory } from "../services/economy";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";
import type { ArtKind } from "../game/engine/sprites";
import { formatSeconds } from "../game/utils/helpers";

interface CardProps {
  cat: ShopCategory; id: string; art: ArtKind; name: string; description: string; rarity: Rarity; price: number; currency: Currency;
  unlockLevel: number; extra?: string; ownedCount?: number; oneTime?: boolean; bulk?: boolean;
}

function ShopCard(p: CardProps) {
  const player = useGameStore((s) => s.player);
  const owned = p.oneTime ? useGameStore.getState().inventory.tools.includes(p.id) : false;
  useGameStore((s) => s.inventory.tools);
  const locked = player.level < p.unlockLevel;
  const funds = p.currency === "coins" ? player.coins : player.petals;
  const can = (n: number) => funds >= p.price * n;
  const missing = p.price - funds;

  return (
    <article className={`paper-soft relative flex flex-col gap-2 p-3 ${locked ? "opacity-80" : ""}`}>
      <div className="flex gap-3">
        <div className="relative grid h-[84px] w-[84px] shrink-0 place-items-center rounded-2xl border-2 border-forest/60 bg-warm">
          <Art kind={p.art} id={p.id} size={76} className={locked ? "opacity-50 grayscale" : ""} title={p.name} />
          {locked && <Lock className="absolute right-1 top-1 rounded-full bg-cream p-0.5 text-forest" size={20} />}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-extrabold leading-tight text-forest">{p.name}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-2"><RarityBadge rarity={p.rarity} /><span className="text-base"><Price amount={p.price} currency={p.currency} /></span></div>
          {p.ownedCount !== undefined && <p className="mt-1 text-xs font-extrabold opacity-70">In bag: {p.ownedCount}</p>}
        </div>
      </div>
      <p className="text-[0.82rem] font-semibold leading-snug opacity-90">{p.description}</p>
      {p.extra && <p className="text-xs font-extrabold text-earth">{p.extra}</p>}
      <div className="mt-auto flex items-center gap-2 pt-1">
        {locked ? (
          <span className="btn btn-sm btn-warm w-full cursor-default !shadow-none opacity-80"><Lock size={14} /> Unlocks at level {p.unlockLevel}</span>
        ) : owned ? (
          <span className="btn btn-sm btn-sage w-full cursor-default !shadow-none"><Check size={16} /> Owned</span>
        ) : (
          <>
            <button className="btn btn-sm btn-sage flex-1" disabled={!can(1)} onClick={() => buyItem(p.cat, p.id, 1)}>
              {can(1) ? <>Buy <span className="inline-flex">{p.currency === "coins" ? <CoinIcon size={16} /> : <PetalIcon size={16} />}</span></> : `Need ${missing} more ${p.currency}`}
            </button>
            {p.bulk && <button className="btn btn-sm btn-pink" disabled={!can(5)} onClick={() => buyItem(p.cat, p.id, 5)} title={`Buy 5 for ${p.price * 5}`}>×5</button>}
          </>
        )}
      </div>
    </article>
  );
}

export default function ShopPage() {
  const [tab, setTab] = useState<"seed" | "deco" | "tool" | "material">("seed");
  const close = useUIStore((s) => s.closeModal);
  const inv = useGameStore((s) => s.inventory);
  const player = useGameStore((s) => s.player);

  return (
    <Modal
      title="Petal Paradise Shop" icon={<Store size={22} />} onClose={close} wide
      headerExtra={<div className="hidden items-center gap-2 sm:flex"><span className="chip"><CoinIcon /> {player.coins}</span><span className="chip"><PetalIcon /> {player.petals}</span></div>}
    >
      <div className="sm:hidden mb-2 flex gap-2"><span className="chip"><CoinIcon /> {player.coins}</span><span className="chip"><PetalIcon /> {player.petals}</span></div>
      <Tabs value={tab} onChange={setTab} tabs={[
        { id: "seed", label: "Seeds", icon: <Sprout size={16} /> },
        { id: "deco", label: "Decorations", icon: <Armchair size={16} /> },
        { id: "tool", label: "Tools & Supplies", icon: <Wrench size={16} /> },
        { id: "material", label: "Garden Care", icon: <Sparkles size={16} /> },
      ]} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tab === "seed" && SHOP_FLOWERS.map((f) => (
          <ShopCard key={f.id} cat="seed" id={f.id} art="seed" name={`${f.name} Seeds`} description={f.description} rarity={f.rarity} price={f.seedCost} currency={f.currency}
            unlockLevel={f.unlockLevel} ownedCount={inv.seeds[f.id] ?? 0} bulk extra={`Grows in ${formatSeconds(f.growSec)} · sells for ${f.sellPrice} coins`} />
        ))}
        {tab === "deco" && DECORATIONS.map((d) => (
          <ShopCard key={d.id} cat="deco" id={d.id} art="deco" name={d.name} description={d.description} rarity={d.rarity} price={d.price} currency={d.currency}
            unlockLevel={d.unlockLevel} ownedCount={inv.decorations[d.id] ?? 0} extra={`Size ${d.w}×${d.h} tiles · placed on grass`} />
        ))}
        {tab === "tool" && TOOLS.map((t) => (
          <ShopCard key={t.id} cat="tool" id={t.id} art="item" name={t.name} description={t.description} rarity={t.rarity} price={t.price} currency={t.currency}
            unlockLevel={t.unlockLevel} oneTime={t.kind === "upgrade"} bulk={t.kind === "consumable"} ownedCount={t.kind === "consumable" ? inv.consumables[t.id] ?? 0 : undefined}
            extra={t.kind === "upgrade" ? "Permanent upgrade" : "Consumable"} />
        ))}
        {tab === "material" && MATERIALS.map((m) => (
          <article key={m.id} className="paper-soft flex flex-col gap-2 p-3">
            <div className="flex gap-3">
              <div className="grid h-[76px] w-[76px] shrink-0 place-items-center rounded-2xl border-2 border-forest/60 bg-warm text-4xl" style={{ background: m.color + "33" }}>
                {m.icon}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-lg font-extrabold leading-tight text-forest">{m.name}</h3>
                <div className="mt-1"><Price amount={m.price} currency={m.currency} /></div>
                <p className="mt-1 text-xs font-extrabold opacity-70">In bag: {inv.materials[m.id] ?? 0}</p>
              </div>
            </div>
            <p className="text-[0.82rem] font-semibold leading-snug opacity-90">{m.description}</p>
            <div className="mt-auto flex gap-2 pt-1">
              <button className="btn btn-sm btn-sage flex-1" onClick={() => buyItem("material", m.id, 1)}>Buy</button>
              <button className="btn btn-sm btn-pink" onClick={() => buyItem("material", m.id, 3)}>×3</button>
            </div>
          </article>
        ))}
      </div>
    </Modal>
  );
}
