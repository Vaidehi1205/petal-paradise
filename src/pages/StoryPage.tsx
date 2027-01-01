import { useState } from "react";
import { BookOpen, Check, Heart, Mail, MessageCircle, ScrollText } from "lucide-react";
import { Modal, Tabs } from "../components/common/Modal";
import { CoinIcon, PetalIcon } from "../components/common/Icons";
import { NPC_MAP, NPCS, STORY_QUESTS } from "../game/data/worldFeatures";
import { claimStoryQuest, talkToNpc } from "../services/storyPhotoServices";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";

export default function StoryPage() {
  const close = useUIStore((s) => s.closeModal);
  const friendship = useGameStore((s) => s.progress.npcFriendship);
  const storyQuests = useGameStore((s) => s.progress.storyQuests);
  const unlockedStories = useGameStore((s) => s.progress.unlockedStories);
  const letters = useGameStore((s) => s.progress.letters);

  const [tab, setTab] = useState<"characters" | "quests" | "letters">("characters");
  const [line, setLine] = useState<Record<string, string>>({});

  return (
    <Modal title="Garden Storybook" icon={<BookOpen size={22} />} onClose={close} wide>
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "characters", label: "Garden Friends", icon: <Heart size={16} /> },
          { id: "quests", label: "Story Quests", icon: <ScrollText size={16} />, badge: STORY_QUESTS.filter((q) => storyQuests[q.id]?.completed && !storyQuests[q.id]?.claimed).length },
          { id: "letters", label: `Letters & Lore (${letters.length})`, icon: <Mail size={16} /> },
        ]}
      />

      {tab === "characters" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {NPCS.map((npc) => {
            const friend = friendship[npc.id] ?? 0;
            const storyOpen = unlockedStories.includes(npc.id);
            return (
              <article key={npc.id} className="paper-soft flex flex-col gap-2.5 p-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-forest text-3xl" style={{ background: npc.accent }}>
                    {npc.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-xl font-extrabold leading-tight text-forest">{npc.name}</h3>
                    <p className="text-xs font-bold text-earth">{npc.role} · {npc.location}</p>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[0.7rem] font-extrabold">
                    <span>Friendship</span>
                    <span>{friend}/100</span>
                  </div>
                  <div className="mt-0.5 h-2.5 overflow-hidden rounded-full border border-forest bg-[#e9e2cf]">
                    <div className="h-full bg-blush transition-[width]" style={{ width: `${friend}%` }} />
                  </div>
                </div>

                <p className="rounded-2xl border border-forest/30 bg-warm p-2.5 font-hand text-xl font-bold leading-snug text-ink">
                  "{line[npc.id] ?? npc.greeting}"
                </p>

                {storyOpen && (
                  <p className="rounded-xl bg-cream/70 p-2 text-xs font-semibold">
                    <strong className="text-forest">{npc.storyTitle}:</strong> {npc.storyBody}
                  </p>
                )}

                <button
                  className="btn btn-sm btn-sage mt-auto"
                  onClick={() => {
                    const reply = talkToNpc(npc.id);
                    setLine((l) => ({ ...l, [npc.id]: reply }));
                  }}
                >
                  <MessageCircle size={15} /> Chat with {npc.name.split(" ")[0]}
                </button>
              </article>
            );
          })}
        </div>
      )}

      {tab === "quests" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {STORY_QUESTS.map((q) => {
            const npc = NPC_MAP[q.npcId];
            const st = storyQuests[q.id] ?? { step: 0, progress: 0, completed: false, claimed: false };
            const stepDef = q.steps[st.step];
            return (
              <article key={q.id} className="paper-soft flex flex-col gap-2.5 p-4">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-forest text-2xl" style={{ background: npc?.accent }}>
                    {npc?.emoji}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-extrabold leading-tight text-forest">{q.title}</h3>
                    <p className="text-xs font-bold text-earth">From {npc?.name}</p>
                  </div>
                </div>
                <p className="text-xs font-semibold opacity-90">{q.description}</p>

                <ul className="space-y-1 text-xs font-bold">
                  {q.steps.map((s, idx) => {
                    const isDone = st.completed || st.claimed || idx < st.step;
                    const isCur = !st.completed && !st.claimed && idx === st.step;
                    return (
                      <li key={s.id} className={`flex items-center justify-between rounded-xl px-2.5 py-1.5 ${isDone ? "bg-sage/60" : isCur ? "bg-cream" : "bg-warm opacity-70"}`}>
                        <span>{isDone ? "✔ " : isCur ? "→ " : ""}{s.label}</span>
                        {isCur && <span>{st.progress}/{stepDef.target}</span>}
                      </li>
                    );
                  })}
                </ul>

                <div className="flex flex-wrap gap-1.5 text-xs">
                  <span className="chip !py-0.5"><CoinIcon size={13} /> {q.reward.coins}</span>
                  <span className="chip !py-0.5"><PetalIcon size={13} /> {q.reward.petals}</span>
                  <span className="chip !py-0.5">⭐ {q.reward.xp} XP</span>
                </div>

                {st.claimed ? (
                  <span className="btn btn-sm btn-sage mt-auto cursor-default !shadow-none"><Check size={15} /> Completed</span>
                ) : st.completed ? (
                  <button className="btn btn-sm btn-pink mt-auto" onClick={() => claimStoryQuest(q.id)}>Claim Story Reward!</button>
                ) : (
                  <span className="btn btn-sm btn-warm mt-auto cursor-default !shadow-none opacity-80">In progress</span>
                )}
              </article>
            );
          })}
        </div>
      )}

      {tab === "letters" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {NPCS.filter((n) => letters.includes(n.id)).map((npc) => (
            <article key={npc.id} className="paper-soft p-4" style={{ background: "#FFF6DC" }}>
              <div className="mb-2 flex items-center gap-2">
                <span className="text-2xl">{npc.emoji}</span>
                <h3 className="font-display text-lg font-extrabold text-forest">{npc.letterTitle}</h3>
              </div>
              <p className="whitespace-pre-line font-hand text-xl font-bold leading-snug text-ink">{npc.letterBody}</p>
            </article>
          ))}
        </div>
      )}
    </Modal>
  );
}
