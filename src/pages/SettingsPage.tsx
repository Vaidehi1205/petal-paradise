import { Home, Music, RotateCcw, Save, Settings, Sparkles, Volume2, Grid3x3, Wind, HelpCircle } from "lucide-react";
import { Modal } from "../components/common/Modal";
import { useGameStore } from "../store/gameStore";
import { useUIStore } from "../store/uiStore";
import { playSfx, startMusic } from "../services/audio";
import { requestReset, returnToMenu } from "../services/gameFlow";
import { saveGame } from "../services/saving";

function Row({ icon, label, hint, children }: { icon: React.ReactNode; label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="paper-soft flex items-center gap-3 p-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-forest bg-cream">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-extrabold">{label}</p>
        {hint && <p className="text-xs font-semibold opacity-75">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="switch" aria-label={label}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span />
    </label>
  );
}

export default function SettingsPage() {
  const close = useUIStore((s) => s.closeModal);
  const screen = useUIStore((s) => s.screen);
  const settings = useGameStore((s) => s.settings);
  const name = useGameStore((s) => s.player.name);
  const patch = useGameStore((s) => s.patchSettings);
  const setName = useGameStore((s) => s.setName);
  const inGame = screen === "garden";

  return (
    <Modal title="Settings" icon={<Settings size={22} />} onClose={close}>
      <div className="flex flex-col gap-2.5">
        {inGame && (
          <Row icon={<Sparkles size={18} />} label="Gardener name" hint="Shown in the top bar">
            <input type="text" maxLength={20} value={name} onChange={(e) => setName(e.target.value)} onBlur={() => { if (!name.trim()) setName("Gardener"); saveGame(); }} className="!w-40" aria-label="Gardener name" />
          </Row>
        )}
        <Row icon={<Music size={18} />} label="Background music" hint="A calm, cozy tune">
          <input type="range" min={0} max={1} step={0.05} value={settings.musicVolume} onChange={(e) => patch({ musicVolume: +e.target.value })} className="w-24" aria-label="Music volume" />
          <Switch checked={settings.musicOn} label="Music on" onChange={(v) => { patch({ musicOn: v }); if (v) startMusic(); }} />
        </Row>
        <Row icon={<Volume2 size={18} />} label="Sound effects" hint="Planting, watering, rewards…">
          <input type="range" min={0} max={1} step={0.05} value={settings.sfxVolume} onChange={(e) => patch({ sfxVolume: +e.target.value })} onPointerUp={() => playSfx("harvest")} className="w-24" aria-label="Effects volume" />
          <Switch checked={settings.sfxOn} label="Sound effects on" onChange={(v) => { patch({ sfxOn: v }); if (v) setTimeout(() => playSfx("click"), 50); }} />
        </Row>
        <Row icon={<Wind size={18} />} label="Reduce motion" hint="Fewer animations & particles">
          <Switch checked={settings.reducedMotion} label="Reduce motion" onChange={(v) => patch({ reducedMotion: v })} />
        </Row>
        <Row icon={<Grid3x3 size={18} />} label="Show tile grid" hint="Helps with placing decorations">
          <Switch checked={settings.showGrid} label="Show grid" onChange={(v) => patch({ showGrid: v })} />
        </Row>

        {inGame && (
          <>
            <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
              <button className="btn btn-sky" onClick={() => { const ok = saveGame(); useUIStore.getState().toast(ok ? "Garden saved!" : "Couldn't save — storage may be full.", ok ? "success" : "warn"); playSfx("click"); }}><Save size={18} /> Save now</button>
              <button className="btn btn-lav" onClick={() => { playSfx("click"); close(); useUIStore.getState().setTutorial(0, null); }}><HelpCircle size={18} /> Replay tutorial</button>
              <button className="btn btn-sage" onClick={() => { playSfx("click"); returnToMenu(); }}><Home size={18} /> Main menu</button>
              <button className="btn btn-danger" onClick={() => requestReset()}><RotateCcw size={18} /> Reset progress</button>
            </div>
            <p className="text-center text-xs font-bold opacity-70">Autosaves every 15 seconds and after every important action.</p>
          </>
        )}
      </div>
    </Modal>
  );
}
