import { useState } from "react";
import { BookOpen, Check, Compass, Lock, Map, Sparkles } from "lucide-react";
import { Modal, Tabs } from "../components/common/Modal";
import { CoinIcon, PetalIcon } from "../components/common/Icons";
import { EXPLORE_ZONES, type ExploreZone } from "../game/data/worldFeatures";
import { completePuzzleAndClaim } from "../services/worldServices";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";
import { playSfx } from "../services/audio";

function ZonePuzzle({ zone, onSolved }: { zone: ExploreZone; onSolved: () => void }) {
  // Symbol matching state
  const [pickedIdx, setPickedIdx] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  // Color sequence state
  const [seqInput, setSeqInput] = useState<string[]>([]);
  // Hidden objects state
  const [foundKeys, setFoundKeys] = useState<number[]>([]);
  // Statue alignment state
  const STATUE_OPTS = ["sun", "flower", "moon"];
  const STATUE_EMOJI: Record<string, string> = { sun: "☀️", flower: "🌸", moon: "🌙" };
  const [statues, setStatues] = useState<string[]>(["moon", "sun", "flower"]);
  // Riddle state
  const [wrongMsg, setWrongMsg] = useState("");

  if (zone.puzzleType === "symbols") {
    const syms: string[] = zone.puzzleData.symbols;
    const pick = (i: number) => {
      if (matched.includes(i) || pickedIdx.includes(i)) return;
      playSfx("click");
      const next = [...pickedIdx, i];
      setPickedIdx(next);
      if (next.length === 2) {
        if (syms[next[0]] === syms[next[1]]) {
          const nm = [...matched, next[0], next[1]];
          setMatched(nm);
          setPickedIdx([]);
          if (nm.length === syms.length) onSolved();
        } else {
          setTimeout(() => setPickedIdx([]), 550);
        }
      }
    };
    return (
      <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
        {syms.map((s, i) => {
          const open = pickedIdx.includes(i) || matched.includes(i);
          return (
            <button
              key={i}
              onClick={() => pick(i)}
              className={`h-20 rounded-2xl border-2 border-forest text-3xl transition ${open ? "bg-cream" : "bg-sage/70 hover:-translate-y-0.5"}`}
            >
              {open ? s : "🍃"}
            </button>
          );
        })}
      </div>
    );
  }

  if (zone.puzzleType === "colors") {
    const COLORS = [
      { id: "blush", label: "Blush", bg: "#E9B8C7" },
      { id: "cream", label: "Cream", bg: "#F3DFAC" },
      { id: "sage", label: "Sage", bg: "#B9D5B1" },
      { id: "sky", label: "Sky", bg: "#91B9C6" },
    ];
    const target: string[] = zone.puzzleData.sequence;
    const tap = (id: string) => {
      playSfx("click");
      const expected = target[seqInput.length];
      if (id === expected) {
        const next = [...seqInput, id];
        setSeqInput(next);
        setWrongMsg("");
        if (next.length === target.length) onSolved();
      } else {
        setSeqInput([]);
        setWrongMsg("Oops! Listen to the clue and start from Blush.");
        playSfx("error");
      }
    };
    return (
      <div className="text-center">
        <div className="mx-auto grid max-w-xs grid-cols-2 gap-3">
          {COLORS.map((c) => (
            <button
              key={c.id}
              onClick={() => tap(c.id)}
              className="btn btn-lg w-full"
              style={{ background: c.bg }}
            >
              {c.label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs font-extrabold">Progress: {seqInput.length} / {target.length}</p>
        {wrongMsg && <p className="mt-1 text-xs font-bold text-[#a3423a]">{wrongMsg}</p>}
      </div>
    );
  }

  if (zone.puzzleType === "hidden") {
    const SPOTS = [
      { i: 0, x: 14, y: 24, key: true },
      { i: 1, x: 45, y: 68, key: true },
      { i: 2, x: 78, y: 34, key: true },
      { i: 3, x: 30, y: 50, key: false },
      { i: 4, x: 64, y: 74, key: false },
    ];
    return (
      <div className="relative mx-auto h-48 w-full max-w-md overflow-hidden rounded-3xl border-[3px] border-forest bg-gradient-to-b from-[#9EC296] to-[#6E9666]">
        {SPOTS.map((sp) => {
          const found = foundKeys.includes(sp.i);
          return (
            <button
              key={sp.i}
              style={{ left: `${sp.x}%`, top: `${sp.y}%` }}
              onClick={() => {
                if (!sp.key || found) return;
                playSfx("butterfly");
                const next = [...foundKeys, sp.i];
                setFoundKeys(next);
                if (next.length >= zone.puzzleData.targets) onSolved();
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-1 text-2xl transition hover:scale-125"
              title="Search here"
            >
              {sp.key ? (found ? "✅" : "🗝️") : "🌿"}
            </button>
          );
        })}
        <p className="absolute bottom-2 right-3 rounded-full bg-warm/90 px-2.5 py-0.5 text-xs font-extrabold">
          Keys found: {foundKeys.length} / {zone.puzzleData.targets}
        </p>
      </div>
    );
  }

  if (zone.puzzleType === "statues") {
    const target: string[] = zone.puzzleData.target;
    const cycle = (idx: number) => {
      playSfx("click");
      const next = [...statues];
      next[idx] = STATUE_OPTS[(STATUE_OPTS.indexOf(next[idx]) + 1) % STATUE_OPTS.length];
      setStatues(next);
      if (next.every((s, i) => s === target[i])) onSolved();
    };
    return (
      <div className="flex justify-center gap-4">
        {statues.map((st, idx) => (
          <button
            key={idx}
            onClick={() => cycle(idx)}
            className="paper-soft flex h-28 w-24 flex-col items-center justify-center gap-1 transition hover:-translate-y-1"
          >
            <span className="text-4xl">{STATUE_EMOJI[st]}</span>
            <span className="text-xs font-extrabold capitalize">{st}</span>
          </button>
        ))}
      </div>
    );
  }

  // Riddle
  return (
    <div className="text-center">
      <div className="mx-auto grid max-w-sm grid-cols-2 gap-2.5">
        {(zone.puzzleData.options as string[]).map((opt) => (
          <button
            key={opt}
            className="btn btn-warm"
            onClick={() => {
              if (opt === zone.puzzleData.answer) onSolved();
              else { setWrongMsg("Not quite — think about what wakes seeds after cloudy skies!"); playSfx("error"); }
            }}
          >
            {opt}
          </button>
        ))}
      </div>
      {wrongMsg && <p className="mt-2 text-xs font-bold text-[#a3423a]">{wrongMsg}</p>}
    </div>
  );
}

export default function ExplorePage() {
  const close = useUIStore((s) => s.closeModal);
  const level = useGameStore((s) => s.player.level);
  const unlocked = useGameStore((s) => s.progress.unlockedLocations);
  const claimed = useGameStore((s) => s.progress.claimedTreasures);

  const [tab, setTab] = useState<"map" | "clues">("map");
  const [activeZone, setActiveZone] = useState<ExploreZone | null>(null);
  const [rewardZone, setRewardZone] = useState<ExploreZone | null>(null);

  return (
    <Modal title="Secret Garden" icon={<Compass size={22} />} onClose={close} wide>
      {rewardZone ? (
        <div className="paper-soft mx-auto max-w-md p-6 text-center">
          <p className="text-5xl mb-2">🎁</p>
          <p className="font-hand text-2xl font-bold text-earth">Chest Unlocked!</p>
          <h3 className="font-display text-3xl font-extrabold text-forest">{rewardZone.name}</h3>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <span className="chip"><CoinIcon size={16} /> +{rewardZone.reward.coins}</span>
            <span className="chip"><PetalIcon size={16} /> +{rewardZone.reward.petals}</span>
            {rewardZone.reward.seeds && <span className="chip">🌱 Rare Seeds</span>}
            {rewardZone.reward.furniture && <span className="chip">🔮 Special Lamp</span>}
          </div>
          <button className="btn btn-sage btn-lg mt-5" onClick={() => setRewardZone(null)}>Keep Exploring</button>
        </div>
      ) : activeZone ? (
        <div className="paper-soft p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="font-display text-2xl font-extrabold text-forest">{activeZone.emoji} {activeZone.puzzleTitle}</h3>
            <button className="btn btn-sm btn-warm" onClick={() => setActiveZone(null)}>Back to Map</button>
          </div>
          <p className="mb-4 text-center font-hand text-xl font-bold text-earth">{activeZone.puzzlePrompt}</p>
          <ZonePuzzle
            zone={activeZone}
            onSolved={() => {
              const ok = completePuzzleAndClaim(activeZone.id);
              const z = activeZone;
              setActiveZone(null);
              if (ok) setRewardZone(z);
            }}
          />
        </div>
      ) : (
        <>
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { id: "map", label: "Exploration Map", icon: <Map size={16} /> },
              { id: "clues", label: "Clue Journal", icon: <BookOpen size={16} /> },
            ]}
          />

          {tab === "map" ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {EXPLORE_ZONES.map((z, idx) => {
                const isDone = claimed.includes(z.treasureId);
                const levelOk = level >= z.unlockLevel;
                const open = isDone || (levelOk && (idx === 0 || unlocked.includes(z.id)));
                return (
                  <article key={z.id} className={`paper-soft flex flex-col gap-2 p-4 ${open ? "" : "opacity-80"}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-3xl">{open ? z.emoji : "🔒"}</span>
                      {isDone ? (
                        <span className="chip !bg-sage/70 !py-0.5 text-xs"><Check size={12} /> Claimed</span>
                      ) : !levelOk ? (
                        <span className="chip !py-0.5 text-xs">Lv.{z.unlockLevel}</span>
                      ) : (
                        <span className="chip !bg-cream !py-0.5 text-xs"><Sparkles size={12} /> Secret</span>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-extrabold leading-tight text-forest">{z.name}</h3>
                    <p className="text-xs font-semibold opacity-85">{z.desc}</p>
                    <p className="text-xs font-bold text-earth">
                      Reward: {z.reward.coins}c · {z.reward.petals} petals
                    </p>
                    {isDone ? (
                      <span className="btn btn-sm btn-sage mt-auto cursor-default !shadow-none">Treasure Collected ✓</span>
                    ) : open ? (
                      <button className="btn btn-sm btn-pink mt-auto" onClick={() => setActiveZone(z)}>
                        Solve Puzzle &amp; Open Chest
                      </button>
                    ) : (
                      <span className="btn btn-sm btn-warm mt-auto cursor-default !shadow-none opacity-75">
                        <Lock size={14} /> {!levelOk ? `Reach Level ${z.unlockLevel}` : "Open previous secret"}
                      </span>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {EXPLORE_ZONES.map((z) => {
                const isDone = claimed.includes(z.treasureId);
                return (
                  <article key={z.id} className="paper-soft p-4" style={{ background: "#FFF6DC" }}>
                    <h3 className="font-display text-lg font-extrabold text-forest">{z.emoji} {z.name}</h3>
                    <p className="mt-1 font-hand text-xl font-bold text-earth">"{z.clue}"</p>
                    <p className="mt-2 text-xs font-extrabold">{isDone ? "✔ Mystery solved!" : "Still hidden in the garden..."}</p>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </Modal>
  );
}
