import { useEffect, useMemo, useRef } from "react";
import { motion } from "motion/react";
import { Flower2, Play, Settings, Sprout, Volume2, VolumeX } from "lucide-react";
import { MenuScene } from "../game/engine/menuScene";
import { useUIStore } from "../store/uiStore";
import { useGameStore } from "../store/gameStore";
import { continueGame, requestNewGame } from "../services/gameFlow";
import { loadSave } from "../services/saving";
import { playSfx, startMusic, toggleSound } from "../services/audio";

export default function MainMenu() {
  const hasSave = useUIStore((s) => s.hasSave);
  const open = useUIStore((s) => s.openModal);
  const soundOn = useGameStore((s) => s.settings.musicOn || s.settings.sfxOn);
  const reduced = useGameStore((s) => s.settings.reducedMotion);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<MenuScene | null>(null);
  const summary = useMemo(() => (hasSave ? loadSave() : null), [hasSave]);

  useEffect(() => {
    const scene = new MenuScene(canvasRef.current!, useGameStore.getState().settings.reducedMotion);
    sceneRef.current = scene;
    const fit = () => { const b = wrapRef.current!.getBoundingClientRect(); scene.resize(b.width, b.height); };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrapRef.current!);
    scene.start();
    return () => { ro.disconnect(); scene.stop(); };
  }, []);
  useEffect(() => { sceneRef.current?.setReduced(reduced); }, [reduced]);

  const title = "PETAL PARADISE".split(" ");

  return (
    <div ref={wrapRef} className="relative h-dvh w-full overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0" aria-hidden />

      <button
        className="tool-btn absolute right-3 top-3 z-10 !min-w-0 !p-2.5" aria-label={soundOn ? "Turn sound off" : "Turn sound on"} title="Sound"
        onClick={() => { toggleSound(); playSfx("click"); }}
      >
        {soundOn ? <Volume2 size={22} /> : <VolumeX size={22} />}
      </button>

      <main className="relative z-10 flex h-full flex-col items-center px-4 pt-[7vh] text-center">
        <motion.div initial={{ opacity: 0, y: -30, rotate: -2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ type: "spring", stiffness: 120, damping: 14 }}>
          <div className="mx-auto mb-1 flex items-center justify-center gap-2 text-forest">
            <Flower2 className="float-y" size={28} />
            <span className="font-hand text-2xl font-bold sm:text-3xl" style={{ textShadow: "0 1px 0 #FFF9F0" }}>a cozy gardening storybook</span>
            <Flower2 className="float-y" size={28} style={{ animationDelay: "1s" }} />
          </div>
          <h1 className="title-text leading-[0.95]" style={{ fontSize: "clamp(2.6rem, 10vw, 6.4rem)" }}>
            {title.map((word, wi) => (
              <span key={word} className="block">
                {word.split("").map((ch, i) => (
                  <motion.span
                    key={i} className="inline-block"
                    initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.15 + (wi * 6 + i) * 0.05, type: "spring", stiffness: 220, damping: 12 }}
                    whileHover={{ y: -8, rotate: i % 2 ? 6 : -6 }}
                  >{ch}</motion.span>
                ))}
              </span>
            ))}
          </h1>
          <p className="mt-3 font-hand text-3xl font-bold text-forest sm:text-4xl" style={{ textShadow: "0 2px 0 #FFF9F0, 0 0 14px #FFF9F0" }}>Your Little Dream Garden</p>
        </motion.div>

        <motion.div className="mt-6 flex w-full max-w-xs flex-col gap-3 sm:mt-8" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
          {hasSave && (
            <button className="btn btn-sage btn-lg" onClick={() => { startMusic(); continueGame(); }} autoFocus>
              <Play size={22} fill="currentColor" /> Continue Game
            </button>
          )}
          {hasSave && summary && (
            <p className="-mt-1 rounded-full bg-warm/85 px-3 py-1 text-xs font-extrabold text-forest border border-forest/40">
              {summary.player.name} · Level {summary.player.level} · {summary.player.coins} coins
            </p>
          )}
          <button className={`btn ${hasSave ? "btn-pink" : "btn-sage btn-lg"}`} onClick={() => { startMusic(); requestNewGame(); }} autoFocus={!hasSave}>
            <Sprout size={hasSave ? 18 : 22} /> {hasSave ? "New Garden" : "Start Gardening"}
          </button>
          <button className="btn btn-lav" onClick={() => { playSfx("click"); open("settings"); }}>
            <Settings size={18} /> Settings
          </button>
        </motion.div>

        <p className="absolute bottom-2 left-0 right-0 text-xs font-bold text-forest/80" style={{ textShadow: "0 1px 0 #FFF9F0" }}>
          Your garden saves automatically in this browser 🌷
        </p>
      </main>
    </div>
  );
}
