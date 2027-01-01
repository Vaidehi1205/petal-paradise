import { useState } from "react";
import { Check, Lock, Shirt } from "lucide-react";
import { Modal, Tabs } from "../components/common/Modal";
import { AvatarPreview } from "../components/common/AvatarPreview";
import { CoinIcon, PetalIcon, Price } from "../components/common/Icons";
import { WARDROBE_ITEMS, type WardrobeSlot } from "../game/data/worldFeatures";
import { buyOrEquipWardrobe, isWardrobeOwned } from "../services/lifeServices";
import { useFeatureStore } from "../store/featureStore";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";

const SLOT_TABS: { id: WardrobeSlot; label: string }[] = [
  { id: "hairStyle", label: "Hair" },
  { id: "hairColor", label: "Hair Color" },
  { id: "outfit", label: "Outfits" },
  { id: "apron", label: "Aprons" },
  { id: "boots", label: "Boots" },
  { id: "hat", label: "Hats" },
  { id: "bag", label: "Bags" },
  { id: "accessory", label: "Extras" },
];

export default function WardrobePage() {
  const close = useUIStore((s) => s.closeModal);
  const avatar = useFeatureStore((s) => s.avatar);
  const player = useGameStore((s) => s.player);
  const ownedList = useGameStore((s) => s.inventory.wardrobe);
  const [slot, setSlot] = useState<WardrobeSlot>("outfit");

  const items = WARDROBE_ITEMS.filter((i) => i.slot === slot);

  return (
    <Modal
      title="Gardener Wardrobe"
      icon={<Shirt size={22} />}
      onClose={close}
      wide
      headerExtra={
        <div className="hidden items-center gap-2 sm:flex">
          <span className="chip"><CoinIcon size={18} /> {player.coins}</span>
          <span className="chip"><PetalIcon size={18} /> {player.petals}</span>
        </div>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        {/* Live Preview */}
        <section className="paper-soft flex flex-col items-center justify-center p-4 text-center">
          <div className="grid place-items-center rounded-3xl border-2 border-forest bg-gradient-to-b from-[#FAF4E4] to-[#E6EFE0] p-3">
            <AvatarPreview avatar={avatar} size={175} />
          </div>
          <p className="mt-2 font-display text-xl font-extrabold text-forest">{player.name}</p>
          <p className="text-xs font-bold opacity-75">Level {player.level} Gardener · Visible in your garden!</p>
          <p className="mt-1 text-[0.7rem] font-semibold text-earth">Cosmetic items never affect gameplay balance.</p>
        </section>

        {/* Wardrobe Grid */}
        <section className="flex flex-col">
          <Tabs value={slot} onChange={setSlot} tabs={SLOT_TABS} />
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const owned = item.free || ownedList.includes(item.id) || isWardrobeOwned(item.id);
              const equipped = avatar[slot] === item.id;
              const locked = !owned && player.level < item.unlockLevel;
              return (
                <article key={item.id} className={`paper-soft flex flex-col items-center gap-2 p-3 text-center ${equipped ? "!bg-sage/65" : ""}`}>
                  <span
                    className="grid h-12 w-12 place-items-center rounded-full border-2 border-forest shadow-inner"
                    style={{ background: item.color === "transparent" ? "#FAF5E8" : item.color }}
                  >
                    {item.color === "transparent" && <span className="text-xs font-bold opacity-50">None</span>}
                  </span>
                  <h3 className="font-display text-base font-extrabold leading-tight text-forest">{item.name}</h3>
                  {equipped ? (
                    <span className="btn btn-sm btn-sage w-full cursor-default !shadow-none"><Check size={14} /> Wearing</span>
                  ) : owned ? (
                    <button className="btn btn-sm btn-warm w-full" onClick={() => buyOrEquipWardrobe(item.id)}>Equip</button>
                  ) : locked ? (
                    <span className="btn btn-sm btn-warm w-full cursor-default !shadow-none opacity-75"><Lock size={14} /> Lv.{item.unlockLevel}</span>
                  ) : (
                    <button className="btn btn-sm btn-pink w-full" onClick={() => buyOrEquipWardrobe(item.id)}>
                      <Price amount={item.price} currency={item.currency} size={14} />
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </Modal>
  );
}
