import { AnimatePresence, motion } from "motion/react";
import { Award, CheckCircle2, Info, Sparkles, TriangleAlert, Gift } from "lucide-react";
import { useUIStore } from "../../store/uiStore";
import { useGameStore } from "../../store/gameStore";
import { playSfx } from "../../services/audio";
import { CoinIcon, PetalIcon } from "./Icons";

export function Toasts() {
  const toasts = useUIStore((s) => s.toasts);
  return (
    <div className="pointer-events-none fixed left-1/2 top-16 z-[70] flex w-[min(92vw,420px)] -translate-x-1/2 flex-col items-center gap-2 sm:top-20" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const Icon = t.kind === "success" ? CheckCircle2 : t.kind === "warn" ? TriangleAlert : t.kind === "achievement" ? Award : Info;
          const bg = t.kind === "success" ? "#B9D5B1" : t.kind === "warn" ? "#F6D2C8" : t.kind === "achievement" ? "#F3DFAC" : "#FFF9F0";
          return (
            <motion.div
              key={t.id} layout
              initial={{ opacity: 0, y: -16, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              className="paper-soft flex w-full items-start gap-2.5 px-3.5 py-2.5 shadow-lg"
              style={{ background: bg }}
            >
              <Icon size={20} className="mt-0.5 shrink-0 text-forest" />
              <div className="min-w-0">
                <p className="text-sm font-extrabold leading-snug">{t.text}</p>
                {t.sub && <p className="text-xs font-semibold leading-snug opacity-80">{t.sub}</p>}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export function ConfirmDialog() {
  const confirm = useUIStore((s) => s.confirm);
  const ask = useUIStore((s) => s.askConfirm);
  return (
    <AnimatePresence>
      {confirm && (
        <motion.div className="fixed inset-0 z-[80] grid place-items-center p-4" style={{ background: "rgba(63,79,60,0.55)" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div role="alertdialog" aria-modal="true" className="paper w-full max-w-md p-6 text-center" initial={{ scale: 0.85, rotate: -2 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0.9, opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}>
            <TriangleAlert className="mx-auto mb-2 text-[#c9695f]" size={36} />
            <h3 className="font-display text-2xl font-extrabold text-forest">{confirm.title}</h3>
            <p className="mt-2 text-sm font-semibold opacity-85">{confirm.message}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button className="btn btn-sage" onClick={() => { playSfx("click"); ask(null); }} autoFocus>Keep playing</button>
              <button className="btn btn-danger" onClick={() => { const fn = confirm.onConfirm; ask(null); fn(); }}>{confirm.confirmLabel}</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const CONFETTI = ["#E9B8C7", "#D8C6E9", "#B9D5B1", "#F3DFAC", "#91B9C6", "#FFF9F0"];

export function LevelUpOverlay() {
  const info = useUIStore((s) => s.levelUps[0]);
  const pop = useUIStore((s) => s.popLevelUp);
  const reduced = useGameStore((s) => s.settings.reducedMotion);
  return (
    <AnimatePresence>
      {info && (
        <motion.div key={info.level} className="fixed inset-0 z-[75] grid place-items-center overflow-hidden p-4" style={{ background: "rgba(63,79,60,0.55)" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          {!reduced && Array.from({ length: 34 }).map((_, i) => (
            <motion.span
              key={i} className="absolute top-0 block rounded-[60%_40%_60%_40%]"
              style={{ left: `${(i * 29) % 100}%`, width: 10 + (i % 4) * 4, height: 6 + (i % 3) * 3, background: CONFETTI[i % CONFETTI.length], border: "1px solid rgba(83,107,80,.5)" }}
              initial={{ y: -40, rotate: 0, opacity: 1 }}
              animate={{ y: "105vh", rotate: 360 + i * 40, x: [0, 30, -30, 20] }}
              transition={{ duration: 3 + (i % 5) * 0.6, delay: (i % 9) * 0.15, repeat: Infinity, ease: "linear" }}
            />
          ))}
          <motion.div className="paper relative w-full max-w-md p-6 text-center" initial={{ scale: 0.5, rotate: -6 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 14 }}>
            <motion.div className="mx-auto mb-1 grid h-24 w-24 place-items-center rounded-full border-[3px] border-forest bg-cream" animate={reduced ? {} : { rotate: [0, -6, 6, 0], scale: [1, 1.08, 1] }} transition={{ duration: 1.6, repeat: Infinity }}>
              <Sparkles size={44} className="text-forest" />
            </motion.div>
            <p className="font-hand text-2xl font-bold text-earth">You bloomed to</p>
            <h2 className="font-display text-5xl font-extrabold text-forest">Level {info.level}!</h2>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
              <span className="chip"><CoinIcon /> +{info.coins}</span>
              {info.petals > 0 && <span className="chip"><PetalIcon /> +{info.petals}</span>}
            </div>
            {info.unlocks.length > 0 && (
              <div className="paper-soft mt-4 p-3 text-left">
                <p className="mb-1 flex items-center gap-1.5 text-sm font-extrabold"><Gift size={16} /> New things to discover</p>
                <ul className="list-disc pl-5 text-sm font-semibold">{info.unlocks.map((u) => <li key={u}>{u}</li>)}</ul>
              </div>
            )}
            <button className="btn btn-sage btn-lg mt-5" onClick={() => { playSfx("click"); pop(); }} autoFocus>Wonderful!</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
