import { useState } from "react";
import { Award, Check, ScrollText, Trophy } from "lucide-react";
import { Modal, Tabs } from "../components/common/Modal";
import { CoinIcon, PetalIcon } from "../components/common/Icons";
import { ACHIEVEMENTS, type AchState } from "../game/data/quests";
import { FLOWERS } from "../game/data/flowers";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";
import { claimQuest } from "../services/quests";
import { msUntilTomorrow } from "../game/utils/helpers";
import { useNow } from "../hooks/useNow";

const TILTS = [-1.8, 1.2, -0.8, 1.9, -1.3, 0.9];

export default function QuestPage() {
  const [tab, setTab] = useState<"daily" | "achievements">("daily");
  const close = useUIStore((s) => s.closeModal);
  const daily = useGameStore((s) => s.progress.daily);
  const achieved = useGameStore((s) => s.progress.achievements);
  const progress = useGameStore((s) => s.progress);
  const level = useGameStore((s) => s.player.level);
  useNow(30_000);
  const left = msUntilTomorrow();
  const h = Math.floor(left / 3_600_000), m = Math.floor((left % 3_600_000) / 60_000);
  const claimable = daily.filter((q) => !q.claimed && q.progress >= q.target).length;

  const ach: AchState = { stats: progress.stats, level, discovered: Object.keys(progress.journal).length, areas: progress.unlockedAreas.length };

  return (
    <Modal title="Quest Board" tone="wood" icon={<ScrollText size={22} />} onClose={close} wide
      headerExtra={<span className="chip hidden sm:inline-flex">New quests in {h}h {m}m</span>}>
      <Tabs value={tab} onChange={setTab} tabs={[
        { id: "daily", label: "Daily Quests", icon: <ScrollText size={16} />, badge: claimable },
        { id: "achievements", label: `Achievements ${Object.keys(achieved).length}/${ACHIEVEMENTS.length}`, icon: <Trophy size={16} /> },
      ]} />

      {tab === "daily" ? (
        <>
          <p className="mb-3 font-hand text-xl font-bold text-warm sm:hidden" style={{ textShadow: "0 1px 0 rgba(60,30,10,.6)" }}>New quests in {h}h {m}m</p>
          <div className="grid gap-5 pt-2 sm:grid-cols-2 lg:grid-cols-3">
            {daily.map((q, i) => {
              const done = q.progress >= q.target;
              const pct = Math.min(100, (q.progress / q.target) * 100);
              return (
                <article key={q.id} className="note relative p-4 pt-5" style={{ transform: `rotate(${TILTS[i % TILTS.length]}deg)` }}>
                  <span className="absolute -top-2.5 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full border-2 border-[#7a3a3a] bg-[#d96a6a] shadow-md" aria-hidden />
                  {q.claimed && (
                    <span className="absolute right-3 top-3 -rotate-12 rounded-lg border-[3px] border-forest/70 px-2 py-0.5 font-display text-sm font-extrabold uppercase text-forest/70">Claimed</span>
                  )}
                  <h3 className="pr-16 font-display text-lg font-extrabold leading-tight text-forest">{q.title}</h3>
                  <div className="mt-3 h-4 overflow-hidden rounded-full border-2 border-forest bg-[#e9e2cf]" role="progressbar" aria-valuenow={q.progress} aria-valuemax={q.target}>
                    <div className={`h-full rounded-full transition-[width] duration-500 ${done ? "bg-[#F2C14E]" : "bg-sage"}`} style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-1 text-xs font-extrabold">{q.progress} / {q.target}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5 text-sm">
                    <span className="chip !py-0.5"><CoinIcon size={16} /> {q.reward.coins}</span>
                    {q.reward.petals > 0 && <span className="chip !py-0.5"><PetalIcon size={16} /> {q.reward.petals}</span>}
                    <span className="chip !py-0.5">⭐ {q.reward.xp} XP</span>
                  </div>
                  <button className={`btn btn-sm mt-3 w-full ${done && !q.claimed ? "btn-sage" : "btn-warm"}`} disabled={!done || q.claimed} onClick={() => claimQuest(q.id)}>
                    {q.claimed ? <><Check size={16} /> Claimed</> : done ? "Claim reward!" : "In progress"}
                  </button>
                </article>
              );
            })}
            {!daily.length && <p className="col-span-full text-center font-bold text-warm">The board is empty… check back in a moment.</p>}
          </div>
          <p className="mt-5 text-center text-xs font-bold text-warm/90">Daily quests reset at local midnight. Rewards can only be claimed once.</p>
        </>
      ) : (
        <div className="grid gap-4 pt-2 sm:grid-cols-2">
          {ACHIEVEMENTS.map((a, i) => {
            const got = achieved[a.id];
            const v = Math.min(a.goal, a.value(ach));
            return (
              <article key={a.id} className={`note flex gap-3 p-3 ${got ? "" : "opacity-85"}`} style={{ transform: `rotate(${TILTS[i % TILTS.length] / 2}deg)` }}>
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-forest ${got ? "bg-[#F2C14E]" : "bg-[#e5dcc6]"}`}><Award size={24} className={got ? "text-forest" : "text-forest/40"} /></span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-base font-extrabold leading-tight text-forest">{a.title}</h3>
                  <p className="text-xs font-semibold opacity-85">{a.description}</p>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full border border-forest bg-[#e9e2cf]"><div className={`h-full ${got ? "bg-[#F2C14E]" : "bg-sage"}`} style={{ width: `${(v / a.goal) * 100}%` }} /></div>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs font-extrabold">
                    {got ? <span className="text-forest">✔ Earned {new Date(got).toLocaleDateString()}</span> : <span>{v}/{a.goal}</span>}
                    <span className="inline-flex items-center gap-0.5"><CoinIcon size={13} />{a.reward.coins}</span>
                    <span className="inline-flex items-center gap-0.5"><PetalIcon size={13} />{a.reward.petals}</span>
                  </p>
                </div>
              </article>
            );
          })}
          <p className="col-span-full text-center text-xs font-bold text-warm/90">Achievements are awarded automatically — {FLOWERS.length} flowers await discovery!</p>
        </div>
      )}
    </Modal>
  );
}
