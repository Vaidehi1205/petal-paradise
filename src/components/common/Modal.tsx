import { useEffect, type ReactNode } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { playSfx } from "../../services/audio";

interface Props {
  title: string;
  icon?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
  tone?: "paper" | "wood";
  headerExtra?: ReactNode;
}

export function Modal({ title, icon, onClose, children, wide, tone = "paper", headerExtra }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-6"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ background: "rgba(63,79,60,0.45)", backdropFilter: "blur(3px)" }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        role="dialog" aria-modal="true" aria-label={title}
        initial={{ scale: 0.88, y: 30, rotate: -1.2, opacity: 0 }}
        animate={{ scale: 1, y: 0, rotate: 0, opacity: 1 }}
        exit={{ scale: 0.92, y: 20, opacity: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        className={`relative flex max-h-full w-full flex-col overflow-hidden ${tone === "paper" ? "paper" : "wood"} ${wide ? "max-w-5xl" : "max-w-2xl"}`}
        style={{ height: wide ? "min(760px, 100%)" : undefined, maxHeight: "100%" }}
      >
        <header className={`flex shrink-0 items-center gap-3 px-4 py-3 sm:px-6 ${tone === "paper" ? "border-b-2 border-dashed border-forest/40" : ""}`}>
          {icon && <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-forest bg-cream text-forest">{icon}</span>}
          <h2 className={`font-display text-2xl font-extrabold sm:text-3xl ${tone === "wood" ? "text-warm" : "text-forest"}`} style={tone === "wood" ? { textShadow: "0 2px 0 rgba(60,30,10,.6)" } : undefined}>{title}</h2>
          <div className="ml-auto flex items-center gap-3">
            {headerExtra}
            <button className="btn btn-pink btn-sm !px-2.5 !py-2.5" onClick={() => { playSfx("click"); onClose(); }} aria-label="Close">
              <X size={18} strokeWidth={3} />
            </button>
          </div>
        </header>
        <div className="scroll-soft min-h-0 flex-1 overflow-y-auto px-3 pb-4 pt-3 sm:px-6">{children}</div>
      </motion.div>
    </motion.div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; icon?: ReactNode; badge?: number }[]; value: T; onChange: (t: T) => void }) {
  return (
    <div role="tablist" className="mb-3 flex flex-wrap gap-2">
      {tabs.map((t) => (
        <button
          key={t.id} role="tab" aria-selected={value === t.id}
          onClick={() => { playSfx("click"); onChange(t.id); }}
          className={`btn btn-sm ${value === t.id ? "btn-sage" : "btn-warm"}`}
          style={value === t.id ? { transform: "translateY(2px)", boxShadow: "0 1px 0 rgba(83,107,80,.45)" } : undefined}
        >
          {t.icon}{t.label}
          {t.badge ? <span className="ml-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#E9A39B] px-1 text-[0.7rem] text-ink border-2 border-forest">{t.badge}</span> : null}
        </button>
      ))}
    </div>
  );
}
