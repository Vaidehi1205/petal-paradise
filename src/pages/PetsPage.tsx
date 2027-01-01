import { useState } from "react";
import { Heart, PawPrint, Sparkles, Utensils } from "lucide-react";
import { Modal, Tabs } from "../components/common/Modal";
import { CoinIcon, PetalIcon, Price } from "../components/common/Icons";
import { PET_ACCESSORIES, PET_SPECIES, PET_SPECIES_MAP, type PetSpecies } from "../game/data/worldFeatures";
import { adoptPet, buyPetAccessory, feedPet, petCompanion, togglePetAccessory } from "../services/lifeServices";
import { useFeatureStore } from "../store/featureStore";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";

export default function PetsPage() {
  const close = useUIStore((s) => s.closeModal);
  const pets = useFeatureStore((s) => s.pets);
  const player = useGameStore((s) => s.player);
  const ownedAcc = useGameStore((s) => s.inventory.petAccessories);
  const treats = useGameStore((s) => s.inventory.materials.pet_treat ?? 0);

  const [tab, setTab] = useState<"mine" | "adopt" | "accessories">(pets.length ? "mine" : "adopt");
  const [names, setNames] = useState<Partial<Record<PetSpecies, string>>>({});

  return (
    <Modal
      title="Adoption Center"
      icon={<PawPrint size={22} />}
      onClose={close}
      wide
      headerExtra={
        <div className="hidden items-center gap-2 sm:flex">
          <span className="chip"><CoinIcon size={18} /> {player.coins}</span>
          <span className="chip">🍪 {treats} Treats</span>
        </div>
      }
    >
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "mine", label: `My Companions (${pets.length})`, icon: <Heart size={16} /> },
          { id: "adopt", label: "Adopt a Pet", icon: <PawPrint size={16} /> },
          { id: "accessories", label: "Accessories", icon: <Sparkles size={16} /> },
        ]}
      />

      {tab === "mine" && (
        pets.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {pets.map((pet) => {
              const def = PET_SPECIES_MAP[pet.species];
              return (
                <article key={pet.id} className="paper-soft flex flex-col gap-2.5 p-4">
                  <div className="flex items-center gap-3">
                    <div className="relative grid h-16 w-16 place-items-center rounded-full border-2 border-forest text-4xl" style={{ background: def.coat }}>
                      <span className="float-y">{def.emoji}</span>
                      {pet.accessories[0] && (
                        <span className="absolute -top-2 right-0 text-lg">
                          {PET_ACCESSORIES.find((a) => a.id === pet.accessories[0])?.emoji}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-xl font-extrabold leading-tight text-forest">{pet.name}</h3>
                      <p className="text-xs font-bold text-earth">{def.label} · Friendship Lv.{pet.level}</p>
                      <p className="text-[0.68rem] font-semibold opacity-70">Roaming: {pet.location}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[0.7rem] font-extrabold">
                    <div>
                      <span>Happy {pet.happiness}%</span>
                      <div className="mt-0.5 h-2 overflow-hidden rounded-full border border-forest bg-[#e9e2cf]">
                        <div className="h-full bg-blush" style={{ width: `${pet.happiness}%` }} />
                      </div>
                    </div>
                    <div>
                      <span>Tummy {pet.hunger}%</span>
                      <div className="mt-0.5 h-2 overflow-hidden rounded-full border border-forest bg-[#e9e2cf]">
                        <div className="h-full bg-sage" style={{ width: `${pet.hunger}%` }} />
                      </div>
                    </div>
                    <div>
                      <span>Bond {pet.friendship}%</span>
                      <div className="mt-0.5 h-2 overflow-hidden rounded-full border border-forest bg-[#e9e2cf]">
                        <div className="h-full bg-[#F2C14E]" style={{ width: `${pet.friendship}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button className="btn btn-sm btn-sage flex-1" onClick={() => feedPet(pet.id)}>
                      <Utensils size={14} /> Feed {treats > 0 ? "(Treat)" : "(Snack)"}
                    </button>
                    <button className="btn btn-sm btn-pink flex-1" onClick={() => petCompanion(pet.id)}>
                      <Heart size={14} /> Cuddle &amp; Play
                    </button>
                  </div>

                  {ownedAcc.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[0.68rem] font-bold opacity-75">Wear:</span>
                      {ownedAcc.map((accId) => {
                        const a = PET_ACCESSORIES.find((x) => x.id === accId)!;
                        const active = pet.accessories.includes(accId);
                        return (
                          <button
                            key={accId}
                            onClick={() => togglePetAccessory(pet.id, accId)}
                            className={`rounded-full border border-forest px-2 py-0.5 text-xs font-bold ${active ? "bg-cream" : "bg-warm opacity-75"}`}
                          >
                            {a.emoji} {a.name.split(" ")[0]}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="paper-soft p-8 text-center">
            <p className="text-4xl mb-2">🐾</p>
            <p className="font-display text-xl font-extrabold text-forest">No companions yet!</p>
            <p className="mt-1 text-sm font-semibold opacity-80">Adopt a bunny, kitten, hedgehog, or puppy to stroll around your garden.</p>
            <button className="btn btn-sage mt-4" onClick={() => setTab("adopt")}>Visit Adoption Center</button>
          </div>
        )
      )}

      {tab === "adopt" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {PET_SPECIES.map((sp) => (
            <article key={sp.species} className="paper-soft flex flex-col gap-2.5 p-4">
              <div className="flex items-center gap-3">
                <div className="grid h-16 w-16 place-items-center rounded-full border-2 border-forest text-4xl" style={{ background: sp.coat }}>
                  {sp.emoji}
                </div>
                <div>
                  <h3 className="font-display text-xl font-extrabold text-forest">{sp.label}</h3>
                  <div className="mt-0.5"><Price amount={sp.costCoins} currency="coins" size={16} /></div>
                </div>
              </div>
              <p className="text-xs font-semibold opacity-90">{sp.desc}</p>
              <input
                type="text"
                maxLength={18}
                placeholder={`Name your ${sp.species}...`}
                value={names[sp.species] ?? ""}
                onChange={(e) => setNames((n) => ({ ...n, [sp.species]: e.target.value }))}
              />
              <button
                className="btn btn-sage btn-sm"
                disabled={player.coins < sp.costCoins}
                onClick={() => {
                  if (adoptPet(sp.species, names[sp.species] ?? "")) {
                    setNames((n) => ({ ...n, [sp.species]: "" }));
                    setTab("mine");
                  }
                }}
              >
                Adopt {sp.label}
              </button>
            </article>
          ))}
          <p className="col-span-full text-center text-xs font-bold opacity-75">
            Cozy promise: pets are always safe and happy — they will never leave even if you take a break!
          </p>
        </div>
      )}

      {tab === "accessories" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PET_ACCESSORIES.map((a) => {
            const own = ownedAcc.includes(a.id);
            return (
              <article key={a.id} className="paper-soft flex flex-col items-center gap-2 p-4 text-center">
                <div className="grid h-16 w-16 place-items-center rounded-full border-2 border-forest text-3xl" style={{ background: a.color + "55" }}>
                  {a.emoji}
                </div>
                <h3 className="font-display text-lg font-extrabold text-forest">{a.name}</h3>
                {own ? (
                  <span className="btn btn-sm btn-sage cursor-default !shadow-none">Owned ✓</span>
                ) : (
                  <button className="btn btn-sm btn-pink" onClick={() => buyPetAccessory(a.id)}>
                    Buy <Price amount={a.price} currency={a.currency} size={14} />
                  </button>
                )}
              </article>
            );
          })}
          <div className="col-span-full flex justify-center">
            <span className="chip"><PetalIcon size={16} /> {player.petals} Petals available</span>
          </div>
        </div>
      )}
    </Modal>
  );
}
