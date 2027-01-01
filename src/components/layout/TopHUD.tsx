import { useEffect, useRef, useState } from "react";
import { Cloud, CloudRain, Sun, Volume2, VolumeX, Rainbow } from "lucide-react";
import { useGameStore } from "../../store/gameStore";
import { useGardenStore } from "../../store/gardenStore";
import { xpForLevel } from "../../services/levels";
import { XP_CONFIG, WEATHER_LABEL } from "../../game/data/config";
import { CoinIcon, PetalIcon } from "../common/Icons";
import { fmtNum } from "../../game/utils/helpers";
import { toggleSound, playSfx } from "../../services/audio";
import { useNow } from "../../hooks/useNow";

function Counter({ value, icon, label }: { value: number; icon: React.ReactNode; label: string }) {
  const [bump, setBump] = useState(false);
  const prev = useRef(value);
  useEffect(() => {
    if (prev.current !== value) { setBump(true); const t = setTimeout(() => setBump(false), 450); prev.current = value; return () => clearTimeout(t); }
  }, [value]);
  return (
    <div className="chip text-base sm:text-lg" title={label} aria-label={`${label}: ${value}`}>
      <span className={bump ? "bump" : ""}>{icon}</span>
      <span className={bump ? "bump" : ""}>{fmtNum(value)}</span>
    </div>
  );
}

const WEATHER_TIP = {
  sunny: "Sunny — warm light, butterflies love it.",
  cloudy: "Cloudy — lamps glow brighter.",
  rainy: "Rainy — plants get watered automatically, and blooms may drop bonus petals!",
};

export function TopHUD() {
  const player = useGameStore((s) => s.player);
  const soundOn = useGameStore((s) => s.settings.musicOn || s.settings.sfxOn);
  const weather = useGardenStore((s) => s.weather);
  useNow(5000);
  const need = xpForLevel(player.level);
  const pct = player.level >= XP_CONFIG.maxLevel ? 100 : Math.min(100, (player.xp / need) * 100);
  const WIcon = weather.type === "sunny" ? Sun : weather.type === "cloudy" ? Cloud : CloudRain;
  const rainbow = weather.special === "rainbow" && weather.specialUntil > Date.now();

  return (
    <header className="paper z-20 mx-1.5 mt-1.5 flex shrink-0 items-center gap-2 px-2 py-1.5 sm:mx-3 sm:mt-2 sm:gap-4 sm:px-4 sm:py-2" style={{ borderRadius: "22px 26px 20px 24px / 24px 20px 26px 22px" }}>
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <div className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full border-[2.5px] border-forest bg-blush font-display text-xl font-extrabold sm:h-12 sm:w-12" title={`Level ${player.level}`}>
          {player.level}
          <span className="absolute -bottom-1 -right-1 rounded-full border-2 border-forest bg-cream px-1 text-[0.55rem] font-extrabold">LV</span>
        </div>
        <div className="min-w-0 flex-1 max-w-[230px]">
          <p className="truncate font-display text-sm font-extrabold leading-tight sm:text-base">{player.name}</p>
          <div className="relative h-4 overflow-hidden rounded-full border-2 border-forest bg-[#e9e2cf]" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Experience">
            <div className="h-full rounded-full bg-sage transition-[width] duration-500" style={{ width: `${pct}%`, boxShadow: "inset 0 -3px 0 rgba(83,107,80,.25)" }} />
            <span className="absolute inset-0 grid place-items-center text-[0.62rem] font-extrabold leading-none">
              {player.level >= XP_CONFIG.maxLevel ? "MAX" : `${player.xp} / ${need} XP`}
            </span>
          </div>
        </div>
      </div>

      <div className="hidden items-center gap-1.5 rounded-full border-2 border-forest bg-warm px-3 py-1 text-sm font-extrabold sm:flex" title={WEATHER_TIP[weather.type]}>
        <WIcon size={18} className={weather.type === "sunny" ? "text-[#d9a21b]" : weather.type === "rainy" ? "text-[#4f9ab5]" : "text-[#7b8ea0]"} />
        {WEATHER_LABEL[weather.type]}
        {rainbow && <Rainbow size={18} className="text-[#d9627f]" aria-label="Rainbow" />}
      </div>
      <div className="sm:hidden" title={WEATHER_TIP[weather.type]}>
        <WIcon size={22} className={weather.type === "sunny" ? "text-[#d9a21b]" : weather.type === "rainy" ? "text-[#4f9ab5]" : "text-[#7b8ea0]"} />
      </div>

      <Counter value={player.coins} icon={<CoinIcon size={24} />} label="Coins" />
      <Counter value={player.petals} icon={<PetalIcon size={24} />} label="Petals" />
      <button className="tool-btn !min-w-0 !p-2" onClick={() => { toggleSound(); playSfx("click"); }} aria-label={soundOn ? "Mute sound" : "Unmute sound"} title="Toggle sound">
        {soundOn ? <Volume2 size={20} /> : <VolumeX size={20} />}
      </button>
    </header>
  );
}
