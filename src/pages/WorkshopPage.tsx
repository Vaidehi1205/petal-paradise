import { useState } from "react";
import { Check, Gift, Scissors, ShoppingBag, Sparkles } from "lucide-react";
import { Modal, Tabs } from "../components/common/Modal";
import { Art } from "../components/common/Art";
import { CoinIcon, PetalIcon, RarityBadge } from "../components/common/Icons";
import { FLOWER_MAP } from "../game/data/flowers";
import {
  BOUQUET_MAP,
  BOUQUET_RECIPES,
  CUSTOMER_ORDERS,
  RIBBON_COLORS,
  WRAPPING_PAPERS,
} from "../game/data/floraFeatures";
import { canCraftBouquet, craftBouquet, fulfillOrder, sellBouquet } from "../services/floraServices";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";

export default function WorkshopPage() {
  const close = useUIStore((s) => s.closeModal);
  const flowers = useGameStore((s) => s.inventory.flowers);
  const bouquets = useGameStore((s) => s.inventory.bouquets);
  const completedOrders = useGameStore((s) => s.progress.completedOrders);
  const player = useGameStore((s) => s.player);

  const [tab, setTab] = useState<"craft" | "orders">("craft");
  const [selectedId, setSelectedId] = useState(BOUQUET_RECIPES[0].id);
  const [wrapId, setWrapId] = useState(WRAPPING_PAPERS[0].id);
  const [ribbonId, setRibbonId] = useState(RIBBON_COLORS[1].id);

  const recipe = BOUQUET_MAP[selectedId] ?? BOUQUET_RECIPES[0];
  const wrap = WRAPPING_PAPERS.find((w) => w.id === wrapId) ?? WRAPPING_PAPERS[0];
  const ribbon = RIBBON_COLORS.find((r) => r.id === ribbonId) ?? RIBBON_COLORS[0];
  const check = canCraftBouquet(recipe);
  const ownedCount = bouquets[recipe.id] ?? 0;

  return (
    <Modal
      title="Flower Workshop"
      icon={<Scissors size={22} />}
      onClose={close}
      wide
      headerExtra={
        <div className="hidden items-center gap-2 sm:flex">
          <span className="chip"><CoinIcon size={18} /> {player.coins}</span>
          <span className="chip"><PetalIcon size={18} /> {player.petals}</span>
        </div>
      }
    >
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "craft", label: "Bouquet Table", icon: <Sparkles size={16} /> },
          { id: "orders", label: "Customer Orders", icon: <ShoppingBag size={16} />, badge: CUSTOMER_ORDERS.filter((o) => !completedOrders.includes(o.id)).length },
        ]}
      />

      {tab === "craft" ? (
        <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
          {/* Recipe list */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            {BOUQUET_RECIPES.map((r) => {
              const ok = canCraftBouquet(r).ok;
              const qty = bouquets[r.id] ?? 0;
              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedId(r.id)}
                  className={`paper-soft flex flex-col gap-1.5 p-3 text-left transition hover:-translate-y-0.5 ${selectedId === r.id ? "!bg-sage/60" : ""}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xl">💐</span>
                    <RarityBadge rarity={r.rarity} />
                  </div>
                  <h3 className="font-display text-base font-extrabold leading-tight text-forest">{r.name}</h3>
                  <p className="text-xs font-bold text-earth">
                    {r.sellPrice} coins · +{r.petals} petals · Lv.{r.unlockLevel}
                  </p>
                  <div className="mt-1 flex items-center justify-between text-[0.7rem] font-extrabold">
                    <span className={ok ? "text-forest" : "opacity-60"}>{ok ? "Ready to craft!" : "Need flowers"}</span>
                    {qty > 0 && <span className="rounded-full bg-cream px-2 py-0.5 border border-forest">Bag ×{qty}</span>}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive preview & customization */}
          <section className="paper-soft flex flex-col gap-3 p-4">
            <div
              className="relative flex min-h-[190px] flex-col items-center justify-center rounded-3xl border-[2.5px] border-forest p-4"
              style={{ background: `linear-gradient(180deg, #FFF9F0 0%, ${wrap.color}66 100%)` }}
            >
              <div className="flex items-end justify-center -space-x-4">
                {recipe.ingredients.map((ing) => (
                  <Art key={ing.flowerId} kind="flower" id={ing.flowerId} size={74} />
                ))}
              </div>
              <div
                className="mt-1 flex items-center justify-center rounded-b-2xl border-2 px-8 py-1.5 font-hand text-lg font-bold shadow-sm"
                style={{ background: wrap.color, borderColor: wrap.edge }}
              >
                <span className="h-3.5 w-10 rounded-full border border-forest/40" style={{ background: ribbon.color }} />
              </div>
              <p className="mt-2 font-display text-xl font-extrabold text-forest">{recipe.name}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              <div>
                <p className="mb-1 text-forest">Wrapping Paper</p>
                <div className="flex flex-wrap gap-1.5">
                  {WRAPPING_PAPERS.map((w) => (
                    <button
                      key={w.id}
                      onClick={() => setWrapId(w.id)}
                      title={w.name}
                      className={`h-7 w-7 rounded-full border-2 ${wrapId === w.id ? "border-forest scale-110 ring-2 ring-[#F2C14E]" : "border-forest/40"}`}
                      style={{ background: w.color }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-1 text-forest">Ribbon Color</p>
                <div className="flex flex-wrap gap-1.5">
                  {RIBBON_COLORS.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setRibbonId(r.id)}
                      title={r.name}
                      className={`h-7 w-7 rounded-full border-2 ${ribbonId === r.id ? "border-forest scale-110 ring-2 ring-[#F2C14E]" : "border-forest/40"}`}
                      style={{ background: r.color }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-forest/40 bg-warm p-2.5 text-xs font-bold">
              <p className="mb-1 text-forest">Required Flowers:</p>
              <div className="flex flex-wrap gap-2">
                {recipe.ingredients.map((ing) => {
                  const have = flowers[ing.flowerId] ?? 0;
                  const enough = have >= ing.qty;
                  return (
                    <span key={ing.flowerId} className={`chip !py-0.5 ${enough ? "!bg-sage/60" : "!bg-[#F6D2C8]"}`}>
                      {FLOWER_MAP[ing.flowerId]?.name}: {have}/{ing.qty}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button className="btn btn-sage flex-1" disabled={!check.ok} onClick={() => craftBouquet(recipe.id)}>
                <Gift size={18} /> Craft Bouquet
              </button>
              <button className="btn btn-pink" disabled={ownedCount < 1} onClick={() => sellBouquet(recipe.id)}>
                Sell ({recipe.sellPrice}c)
              </button>
            </div>
          </section>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CUSTOMER_ORDERS.map((ord) => {
            const done = completedOrders.includes(ord.id);
            const b = BOUQUET_MAP[ord.bouquetId];
            const have = bouquets[ord.bouquetId] ?? 0;
            return (
              <article key={ord.id} className="paper-soft flex flex-col gap-2 p-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-forest bg-cream text-2xl">{ord.emoji}</span>
                  <div>
                    <h3 className="font-display text-lg font-extrabold leading-tight text-forest">{ord.customer}</h3>
                    <p className="text-xs font-bold text-earth">Wants: {b.name}</p>
                  </div>
                </div>
                <p className="font-hand text-lg font-bold text-ink">"{ord.note}"</p>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <span className="chip !py-0.5"><CoinIcon size={14} /> {b.sellPrice + ord.bonusCoins}</span>
                  <span className="chip !py-0.5"><PetalIcon size={14} /> {b.petals + ord.bonusPetals}</span>
                </div>
                {done ? (
                  <span className="btn btn-sm btn-sage mt-auto cursor-default !shadow-none"><Check size={16} /> Delivered</span>
                ) : (
                  <button className="btn btn-sm btn-pink mt-auto" disabled={have < 1} onClick={() => fulfillOrder(ord.id)}>
                    {have > 0 ? "Deliver Bouquet!" : `Craft ${b.name} first`}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </Modal>
  );
}
