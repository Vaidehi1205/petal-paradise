import { useState, type ReactNode } from "react";
import { Backpack, Flower2, Gem, Gift, Lamp, Sparkles, Sprout, FlaskConical } from "lucide-react";
import { Modal, Tabs } from "../components/common/Modal";
import { Art } from "../components/common/Art";
import { RarityBadge } from "../components/common/Icons";
import { FLOWERS } from "../game/data/flowers";
import { BOUQUET_MAP, MATERIAL_MAP } from "../game/data/floraFeatures";
import { COLLECTIBLES, COLLECTIBLE_MAP, DECO_MAP, TOOLS, TOOL_MAP } from "../game/data/items";
import type { ArtKind } from "../game/engine/sprites";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";
import { useConsumable } from "../services/consumables";
import { playSfx } from "../services/audio";
import { formatSeconds } from "../game/utils/helpers";

type Tab = "seeds" | "flowers" | "bouquets" | "materials" | "decorations" | "collectibles" | "supplies";

function Item({ art, id, name, desc, rarity, qty, action }: { art: ArtKind; id: string; name: string; desc: string; rarity: Parameters<typeof RarityBadge>[0]["rarity"]; qty?: number; action?: ReactNode }) {
  return (
    <article className="paper-soft flex gap-3 p-3">
      <div className="relative grid h-[76px] w-[76px] shrink-0 place-items-center rounded-2xl border-2 border-forest/60 bg-warm">
        <Art kind={art} id={id} size={68} title={name} />
        {qty !== undefined && <span className="absolute -bottom-2 -right-2 grid h-7 min-w-7 place-items-center rounded-full border-2 border-forest bg-cream px-1 text-sm font-extrabold">×{qty}</span>}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-display text-base font-extrabold leading-tight text-forest">{name}</h3>
        <div className="mt-0.5"><RarityBadge rarity={rarity} /></div>
        <p className="mt-1 text-xs font-semibold leading-snug opacity-85">{desc}</p>
        {action && <div className="mt-2">{action}</div>}
      </div>
    </article>
  );
}

export default function InventoryPage() {
  const [tab, setTab] = useState<Tab>("seeds");
  const inv = useGameStore((s) => s.inventory);
  const ui = useUIStore.getState();
  const close = useUIStore((s) => s.closeModal);

  const seeds = FLOWERS.filter((f) => (inv.seeds[f.id] ?? 0) > 0);
  const flowers = FLOWERS.filter((f) => (inv.flowers[f.id] ?? 0) > 0);
  const bouquets = Object.keys(inv.bouquets).filter((k) => inv.bouquets[k] > 0 && BOUQUET_MAP[k]);
  const materials = Object.keys(inv.materials).filter((k) => inv.materials[k] > 0 && MATERIAL_MAP[k]);
  const decos = Object.keys(inv.decorations).filter((k) => DECO_MAP[k]);
  const colls = COLLECTIBLES.filter((c) => (inv.collectibles[c.id] ?? 0) > 0);
  const consumables = TOOLS.filter((t) => (inv.consumables[t.id] ?? 0) > 0);
  const ownedTools = inv.tools.filter((t) => TOOL_MAP[t]);

  const empty = (msg: string) => <p className="col-span-full rounded-2xl border-2 border-dashed border-forest/40 p-8 text-center font-bold opacity-70">{msg}</p>;

  return (
    <Modal title="Inventory" icon={<Backpack size={22} />} onClose={close} wide>
      <Tabs value={tab} onChange={setTab} tabs={[
        { id: "seeds", label: "Seeds", icon: <Sprout size={16} /> },
        { id: "flowers", label: "Flowers", icon: <Flower2 size={16} /> },
        { id: "bouquets", label: "Bouquets", icon: <Gift size={16} /> },
        { id: "materials", label: "Care & Pollen", icon: <Sparkles size={16} /> },
        { id: "decorations", label: "Decorations", icon: <Lamp size={16} /> },
        { id: "collectibles", label: "Collectibles", icon: <Gem size={16} /> },
        { id: "supplies", label: "Supplies & Tools", icon: <FlaskConical size={16} /> },
      ]} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tab === "seeds" && (seeds.length ? seeds.map((f) => (
          <Item key={f.id} art="seed" id={f.id} name={`${f.name} Seeds`} desc={`${f.description} Grows in ${formatSeconds(f.growSec)}.`} rarity={f.rarity} qty={inv.seeds[f.id]}
            action={<button className="btn btn-sm btn-sage" onClick={() => { playSfx("click"); ui.selectSeed(f.id); ui.setTool("plant"); ui.closeModal(); }}>Select to plant</button>} />
        )) : empty("No seeds right now — the Shop has plenty!"))}
        {tab === "flowers" && (flowers.length ? flowers.map((f) => (
          <Item key={f.id} art="flower" id={f.id} name={f.name} desc={`Pressed bloom from your garden. Worth ${f.sellPrice} coins when harvested.`} rarity={f.rarity} qty={inv.flowers[f.id]} />
        )) : empty("Harvest flowers to collect them here."))}
        {tab === "bouquets" && (bouquets.length ? bouquets.map((id) => {
          const b = BOUQUET_MAP[id];
          return (
            <article key={id} className="paper-soft flex gap-3 p-3">
              <div className="relative grid h-[76px] w-[76px] shrink-0 place-items-center rounded-2xl border-2 border-forest/60 text-4xl" style={{ background: b.accent + "44" }}>
                💐
                <span className="absolute -bottom-2 -right-2 grid h-7 min-w-7 place-items-center rounded-full border-2 border-forest bg-cream px-1 text-sm font-extrabold">×{inv.bouquets[id]}</span>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-base font-extrabold leading-tight text-forest">{b.name}</h3>
                <div className="mt-0.5"><RarityBadge rarity={b.rarity} /></div>
                <p className="mt-1 text-xs font-semibold opacity-85">{b.description}</p>
                <button className="btn btn-sm btn-pink mt-2" onClick={() => { playSfx("click"); ui.openModal("workshop"); }}>Open Workshop</button>
              </div>
            </article>
          );
        }) : empty("Craft your first bouquet in the Flower Workshop!"))}
        {tab === "materials" && (materials.length ? materials.map((id) => {
          const m = MATERIAL_MAP[id];
          return (
            <article key={id} className="paper-soft flex gap-3 p-3">
              <div className="relative grid h-[76px] w-[76px] shrink-0 place-items-center rounded-2xl border-2 border-forest/60 text-4xl" style={{ background: m.color + "33" }}>
                {m.icon}
                <span className="absolute -bottom-2 -right-2 grid h-7 min-w-7 place-items-center rounded-full border-2 border-forest bg-cream px-1 text-sm font-extrabold">×{inv.materials[id]}</span>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-base font-extrabold leading-tight text-forest">{m.name}</h3>
                <p className="mt-1 text-xs font-semibold opacity-85">{m.description}</p>
              </div>
            </article>
          );
        }) : empty("Harvest flowers or visit the Shop for pollen, fertilizer, and treats."))}
        {tab === "decorations" && (decos.length ? decos.map((id) => (
          <Item key={id} art="deco" id={id} name={DECO_MAP[id].name} desc={DECO_MAP[id].description} rarity={DECO_MAP[id].rarity} qty={inv.decorations[id]}
            action={<button className="btn btn-sm btn-sage" onClick={() => { playSfx("click"); ui.selectDeco(id); ui.setDecoMode("place"); ui.setTool("decorate"); ui.closeModal(); }}>Place in garden</button>} />
        )) : empty("No decorations in your bag. Check the Shop!"))}
        {tab === "collectibles" && (colls.length ? colls.map((c) => (
          <Item key={c.id} art="item" id={c.id} name={COLLECTIBLE_MAP[c.id].name} desc={c.description} rarity={c.rarity} qty={inv.collectibles[c.id]} />
        )) : empty("Friendly butterflies sometimes leave special treasures behind."))}
        {tab === "supplies" && (
          <>
            <Item art="item" id="watering_can" name="Watering Can" desc="Your trusty can. Upgrade it in the Shop for stronger watering." rarity="common" />
            {ownedTools.map((t) => <Item key={t} art="item" id={t} name={TOOL_MAP[t].name} desc={TOOL_MAP[t].description} rarity={TOOL_MAP[t].rarity} />)}
            {consumables.map((t) => (
              <Item key={t.id} art="item" id={t.id} name={t.name} desc={t.description} rarity={t.rarity} qty={inv.consumables[t.id]}
                action={<button className="btn btn-sm btn-pink" onClick={() => useConsumable(t.id)}>{t.id === "mystery_seed" ? "Open packet" : "Use"}</button>} />
            ))}
          </>
        )}
      </div>
      {tab === "flowers" && flowers.length > 0 && <p className="mt-3 text-center text-xs font-bold opacity-70">Total flowers collected: {Object.values(inv.flowers).reduce((a, b) => a + b, 0)}</p>}
    </Modal>
  );
}
