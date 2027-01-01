import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { useUIStore } from "../../store/uiStore";
import { useGameStore } from "../../store/gameStore";
import { queueSave } from "../../services/saving";
import { playSfx } from "../../services/audio";

const STEPS: { title: string; body: string; highlight: string | null }[] = [
  { title: "Welcome to Petal Paradise!", body: "This little garden was abandoned long ago. Together we'll turn it into a dream garden. Here's a quick tour — it only takes a moment.", highlight: null },
  { title: "1 · Choose a seed", body: "Your seeds live in the bar at the bottom of the screen. Tap a seed packet to select it. You start with Daisy and Pink Tulip seeds.", highlight: "seedbar" },
  { title: "2 · Plant it", body: "Pick the Plant tool, then tap an empty brown soil plot. Green outlines mean the plot is ready; red means it's blocked.", highlight: "tool-plant" },
  { title: "3 · Water your plants", body: "Switch to the Watering Can and tap a growing plant. Each watering skips 20% of the remaining time. Rain waters plants for free!", highlight: "tool-water" },
  { title: "4 · Harvest blooms", body: "Fully grown flowers twinkle ✨. Use the Harvest tool to collect them — you'll earn coins, XP and fill your Flower Journal. Greet butterflies for bonus petals!", highlight: "tool-harvest" },
  { title: "5 · Earn more coins", body: "Every harvest pays coins. Daily quests on the Quest Board pay extra coins, petals and XP — don't forget to claim them!", highlight: "nav-quests" },
  { title: "6 · Visit the shop", body: "Spend coins on new seeds, decorations and tools. Higher levels unlock rarer flowers and new garden areas. Happy gardening! 🌷", highlight: "nav-shop" },
];

export function endTutorial() {
  useUIStore.getState().setTutorial(-1, null);
  useGameStore.setState((s) => ({ progress: { ...s.progress, tutorialDone: true } }));
  queueSave();
}

export function Tutorial() {
  const step = useUIStore((s) => s.tutorialStep);
  const setTutorial = useUIStore((s) => s.setTutorial);

  useEffect(() => { if (step >= 0) setTutorial(step, STEPS[step].highlight); }, [step, setTutorial]);

  const go = (n: number) => { playSfx("click"); if (n >= STEPS.length) endTutorial(); else setTutorial(Math.max(0, n), STEPS[Math.max(0, n)].highlight); };

  return (
    <AnimatePresence>
      {step >= 0 && STEPS[step] && (
        <motion.div
          key="tutorial"
          initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
          className="paper pointer-events-auto absolute left-1/2 top-2 z-30 w-[min(94%,520px)] -translate-x-1/2 p-3 sm:top-3 sm:p-4"
          role="dialog" aria-label="Tutorial"
        >
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-forest bg-blush"><Sparkles size={20} /></span>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-lg font-extrabold leading-tight text-forest sm:text-xl">{STEPS[step].title}</h3>
              <p className="mt-1 text-sm font-semibold leading-snug">{STEPS[step].body}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex gap-1" aria-hidden>
              {STEPS.map((_, i) => <span key={i} className={`h-2.5 w-2.5 rounded-full border border-forest ${i === step ? "bg-forest" : "bg-cream"}`} />)}
            </div>
            <button className="btn btn-sm btn-warm ml-auto" onClick={() => { playSfx("click"); endTutorial(); }}>Skip</button>
            {step > 0 && <button className="btn btn-sm btn-lav" onClick={() => go(step - 1)} aria-label="Previous"><ChevronLeft size={16} /></button>}
            <button className="btn btn-sm btn-sage" onClick={() => go(step + 1)}>{step === STEPS.length - 1 ? "Start gardening!" : "Next"} <ChevronRight size={16} /></button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
