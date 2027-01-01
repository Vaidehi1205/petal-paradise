import { useState } from "react";
import { Home, RotateCw, ShoppingBag, Trash2 } from "lucide-react";
import { Modal, Tabs } from "../components/common/Modal";
import { CoinIcon, Price } from "../components/common/Icons";
import {
  COTTAGE_ROOMS,
  FLOORINGS,
  FURNITURE_CATALOG,
  FURNITURE_MAP,
  WALLPAPERS,
  type CottageRoomId,
} from "../game/data/worldFeatures";
import {
  COTTAGE_COLS,
  COTTAGE_ROWS,
  applyFlooring,
  applyWallpaper,
  buyFurniture,
  canPlaceFurniture,
  moveFurniture,
  placeFurniture,
  removeFurniture,
} from "../services/lifeServices";
import { useFeatureStore } from "../store/featureStore";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";

export default function CottagePage() {
  const close = useUIStore((s) => s.closeModal);
  const cottage = useFeatureStore((s) => s.cottage);
  const patchCottage = useFeatureStore((s) => s.patchCottage);
  const furnInv = useGameStore((s) => s.inventory.furniture);
  const player = useGameStore((s) => s.player);
  const wpOwned = useGameStore((s) => s.progress.wallpapersOwned);
  const flOwned = useGameStore((s) => s.progress.flooringsOwned);

  const [tab, setTab] = useState<"room" | "shop" | "style">("room");
  const [selectedDef, setSelectedDef] = useState<string | null>(null);
  const [rotated, setRotated] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const room = cottage.activeRoom;
  const wp = WALLPAPERS.find((w) => w.id === cottage.wallpapers[room]) ?? WALLPAPERS[0];
  const fl = FLOORINGS.find((x) => x.id === cottage.floorings[room]) ?? FLOORINGS[0];
  const roomItems = cottage.furniture.filter((f) => f.room === room);
  const ownedFurnIds = Object.keys(furnInv).filter((k) => furnInv[k] > 0 && FURNITURE_MAP[k]);

  const handleCellClick = (col: number, row: number) => {
    if (draggingId) {
      moveFurniture(draggingId, col, row);
      setDraggingId(null);
      return;
    }
    if (selectedDef) {
      if (placeFurniture(room, selectedDef, col, row, rotated)) {
        if ((useGameStore.getState().inventory.furniture[selectedDef] ?? 0) <= 0) {
          setSelectedDef(null);
        }
      }
    }
  };

  return (
    <Modal
      title="Cozy Cottage"
      icon={<Home size={22} />}
      onClose={close}
      wide
      headerExtra={<span className="chip"><CoinIcon size={18} /> {player.coins}</span>}
    >
      {/* Room Selector */}
      <div className="mb-3 flex flex-wrap gap-2">
        {COTTAGE_ROOMS.map((r) => (
          <button
            key={r.id}
            onClick={() => patchCottage({ activeRoom: r.id as CottageRoomId })}
            className={`btn btn-sm ${room === r.id ? "btn-lav" : "btn-warm"}`}
          >
            {r.emoji} {r.name}
          </button>
        ))}
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "room", label: "Arrange Room" },
          { id: "shop", label: "Furniture Shop", icon: <ShoppingBag size={15} /> },
          { id: "style", label: "Walls & Floors" },
        ]}
      />

      {tab === "room" && (
        <div className="grid gap-4 lg:grid-cols-[1.35fr_0.9fr]">
          {/* Room Canvas Grid */}
          <div className="overflow-hidden rounded-3xl border-[3px] border-forest shadow-md">
            {/* Wallpaper Strip */}
            <div
              className="flex h-16 items-center justify-between px-5"
              style={{ background: `repeating-linear-gradient(90deg, ${wp.bg} 0 18px, ${wp.stripe} 18px 32px)` }}
            >
              <span className="rounded-full border border-forest/40 bg-warm/90 px-3 py-0.5 font-hand text-xl font-bold text-forest">
                {COTTAGE_ROOMS.find((r) => r.id === room)?.name}
              </span>
              <span className="text-2xl">🪟</span>
            </div>

            {/* Interactive Floor Grid */}
            <div
              className="relative grid gap-1 p-2"
              style={{
                gridTemplateColumns: `repeat(${COTTAGE_COLS}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${COTTAGE_ROWS}, 54px)`,
                background: `repeating-linear-gradient(0deg, ${fl.bg} 0 26px, ${fl.line} 26px 28px)`,
              }}
            >
              {Array.from({ length: COTTAGE_ROWS * COTTAGE_COLS }).map((_, idx) => {
                const col = idx % COTTAGE_COLS;
                const row = Math.floor(idx / COTTAGE_COLS);
                const valid = selectedDef ? canPlaceFurniture(room, selectedDef, col, row, rotated) : false;
                return (
                  <button
                    key={idx}
                    onClick={() => handleCellClick(col, row)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (draggingId) { moveFurniture(draggingId, col, row); setDraggingId(null); }
                    }}
                    className={`rounded-lg border border-dashed transition ${
                      selectedDef
                        ? valid
                          ? "border-forest/70 bg-sage/35 hover:bg-sage/55"
                          : "border-[#c9695f]/60 bg-[#e9a39b]/20"
                        : "border-forest/20 hover:bg-white/25"
                    }`}
                    aria-label={`Grid cell ${col},${row}`}
                  />
                );
              })}

              {/* Placed Furniture Overlay */}
              {roomItems.map((item) => {
                const def = FURNITURE_MAP[item.defId];
                if (!def) return null;
                const w = item.rotated && def.rotatable ? def.h : def.w;
                const h = item.rotated && def.rotatable ? def.w : def.h;
                return (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={() => setDraggingId(item.id)}
                    onClick={() => setDraggingId(draggingId === item.id ? null : item.id)}
                    style={{
                      position: "absolute",
                      left: `calc(${(item.col / COTTAGE_COLS) * 100}% + 6px)`,
                      top: `calc(${(item.row / COTTAGE_ROWS) * 100}% + 6px)`,
                      width: `calc(${(w / COTTAGE_COLS) * 100}% - 12px)`,
                      height: `calc(${(h / COTTAGE_ROWS) * 100}% - 12px)`,
                      background: def.color,
                    }}
                    className={`group flex cursor-grab flex-col items-center justify-center rounded-2xl border-2 border-forest shadow-md transition ${draggingId === item.id ? "ring-4 ring-[#F2C14E]" : ""}`}
                    title={`${def.name} (drag to move, click trash to store)`}
                  >
                    <span className="text-2xl leading-none">{def.emoji}</span>
                    <span className="truncate max-w-full px-1 text-[0.6rem] font-extrabold text-forest">{def.name}</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); removeFurniture(item.id); }}
                      className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full border border-forest bg-[#E9A39B] sm:h-5 sm:w-5"
                      title="Put back in bag"
                    >
                      <Trash2 size={10} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Furniture Bag */}
          <aside className="paper-soft flex flex-col gap-2.5 p-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-forest">Your Furniture</h3>
              <button className="btn btn-sm btn-warm" onClick={() => setRotated((r) => !r)} title="Rotate rotatable items">
                <RotateCw size={14} /> {rotated ? "Rotated" : "Rotate"}
              </button>
            </div>
            <p className="text-xs font-semibold opacity-75">
              {selectedDef
                ? `Tap a green tile to place ${FURNITURE_MAP[selectedDef]?.name}.`
                : "Select an item to place, or drag placed items to rearrange."}
            </p>
            <div className="grid gap-2">
              {ownedFurnIds.length ? ownedFurnIds.map((id) => {
                const def = FURNITURE_MAP[id];
                return (
                  <button
                    key={id}
                    onClick={() => setSelectedDef(selectedDef === id ? null : id)}
                    className={`flex items-center gap-2.5 rounded-2xl border-2 p-2 text-left transition ${selectedDef === id ? "border-forest bg-sage/65" : "border-forest/40 bg-warm"}`}
                  >
                    <span className="grid h-10 w-10 place-items-center rounded-xl border border-forest/40 text-2xl" style={{ background: def.color }}>
                      {def.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold text-forest">{def.name}</p>
                      <p className="text-[0.68rem] font-bold opacity-75">{def.w}×{def.h} · Bag ×{furnInv[id]}</p>
                    </div>
                  </button>
                );
              }) : (
                <p className="rounded-xl border-2 border-dashed border-forest/40 p-4 text-center text-xs font-bold opacity-75">
                  Your bag is empty — visit the Furniture Shop tab!
                </p>
              )}
            </div>
          </aside>
        </div>
      )}

      {tab === "shop" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FURNITURE_CATALOG.map((f) => (
            <article key={f.id} className="paper-soft flex flex-col gap-2 p-3">
              <div className="flex items-center gap-3">
                <span className="grid h-14 w-14 place-items-center rounded-2xl border-2 border-forest text-3xl" style={{ background: f.color }}>
                  {f.emoji}
                </span>
                <div>
                  <h3 className="font-display text-base font-extrabold leading-tight text-forest">{f.name}</h3>
                  <p className="text-[0.68rem] font-bold text-earth">{f.collection} Collection · {f.w}×{f.h}</p>
                  <Price amount={f.price} currency={f.currency} size={14} />
                </div>
              </div>
              <div className="mt-auto flex items-center justify-between pt-1">
                <span className="text-xs font-bold opacity-70">In bag: {furnInv[f.id] ?? 0}</span>
                <button className="btn btn-sm btn-sage" onClick={() => buyFurniture(f.id)}>Buy</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === "style" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <section className="paper-soft p-4">
            <h3 className="mb-2 font-display text-lg font-extrabold text-forest">Wallpaper</h3>
            <div className="grid gap-2">
              {WALLPAPERS.map((w) => {
                const own = wpOwned.includes(w.id);
                const active = cottage.wallpapers[room] === w.id;
                return (
                  <button
                    key={w.id}
                    onClick={() => applyWallpaper(room, w.id)}
                    className={`flex items-center gap-3 rounded-2xl border-2 p-2.5 text-left ${active ? "border-forest bg-sage/50" : "border-forest/40 bg-warm"}`}
                  >
                    <span className="h-9 w-12 rounded-lg border border-forest" style={{ background: `repeating-linear-gradient(90deg, ${w.bg} 0 8px, ${w.stripe} 8px 14px)` }} />
                    <span className="flex-1 text-sm font-extrabold">{w.name}</span>
                    {active ? <span className="text-xs font-extrabold">Using</span> : own ? <span className="text-xs font-bold opacity-75">Apply</span> : <Price amount={w.price} currency={w.currency} size={14} />}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="paper-soft p-4">
            <h3 className="mb-2 font-display text-lg font-extrabold text-forest">Flooring</h3>
            <div className="grid gap-2">
              {FLOORINGS.map((x) => {
                const own = flOwned.includes(x.id);
                const active = cottage.floorings[room] === x.id;
                return (
                  <button
                    key={x.id}
                    onClick={() => applyFlooring(room, x.id)}
                    className={`flex items-center gap-3 rounded-2xl border-2 p-2.5 text-left ${active ? "border-forest bg-sage/50" : "border-forest/40 bg-warm"}`}
                  >
                    <span className="h-9 w-12 rounded-lg border border-forest" style={{ background: `repeating-linear-gradient(0deg, ${x.bg} 0 7px, ${x.line} 7px 9px)` }} />
                    <span className="flex-1 text-sm font-extrabold">{x.name}</span>
                    {active ? <span className="text-xs font-extrabold">Using</span> : own ? <span className="text-xs font-bold opacity-75">Apply</span> : <Price amount={x.price} currency={x.currency} size={14} />}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </Modal>
  );
}
