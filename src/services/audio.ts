import { Howl } from "howler";
import { useGameStore } from "../store/gameStore";
import { mulberry32 } from "../game/utils/helpers";

/**
 * All audio is synthesised procedurally into small WAV data-URIs and played through Howler.js,
 * so the game needs no external audio files.
 */
const SR = 22050;

interface Voice {
  t: number; d: number; f: number; f2?: number;
  type?: "sine" | "tri" | "square" | "noise";
  v: number; a?: number; lp?: number; env?: "exp" | "pad"; k?: number;
}

function render(voices: Voice[], dur: number, seed = 7): Float32Array {
  const out = new Float32Array(Math.floor(dur * SR));
  const rnd = mulberry32(seed);
  for (const v of voices) {
    const start = Math.floor(v.t * SR);
    const n = Math.min(Math.floor(v.d * SR), out.length - start);
    let phase = 0, lpState = 0;
    const a = v.a ?? 0.005;
    for (let i = 0; i < n; i++) {
      const tt = i / SR, frac = i / n;
      const f = v.f2 ? v.f + (v.f2 - v.f) * frac : v.f;
      phase += (2 * Math.PI * f) / SR;
      let s: number;
      switch (v.type ?? "sine") {
        case "tri": s = (2 / Math.PI) * Math.asin(Math.sin(phase)); break;
        case "square": s = Math.sin(phase) > 0 ? 0.5 : -0.5; break;
        case "noise": { const x = rnd() * 2 - 1; lpState += (v.lp ?? 0.2) * (x - lpState); s = lpState * 3; break; }
        default: s = Math.sin(phase) + 0.18 * Math.sin(phase * 2);
      }
      const env = v.env === "pad" ? Math.sin(Math.PI * frac) ** 1.2 : Math.min(1, tt / a) * Math.exp(-(v.k ?? 4) * frac);
      const rel = Math.min(1, (n - i) / (0.012 * SR));
      out[start + i] += s * env * rel * v.v;
    }
  }
  for (let i = 0; i < out.length; i++) out[i] = Math.max(-1, Math.min(1, out[i]));
  return out;
}

function toWavUri(samples: Float32Array): string {
  const len = samples.length;
  const buf = new ArrayBuffer(44 + len * 2);
  const dv = new DataView(buf);
  const w = (o: number, s: string) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  w(0, "RIFF"); dv.setUint32(4, 36 + len * 2, true); w(8, "WAVE"); w(12, "fmt ");
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, SR, true); dv.setUint32(28, SR * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
  w(36, "data"); dv.setUint32(40, len * 2, true);
  for (let i = 0; i < len; i++) dv.setInt16(44 + i * 2, samples[i] * 32767, true);
  const bytes = new Uint8Array(buf);
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  return "data:audio/wav;base64," + btoa(bin);
}

const N = (name: string) => {
  const idx = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const m = /^([A-G]#?)(\d)$/.exec(name)!;
  return 440 * Math.pow(2, (idx.indexOf(m[1]) + (+m[2] + 1) * 12 - 69) / 12);
};
const arp = (notes: string[], gap: number, d: number, v: number, type: Voice["type"] = "sine", t0 = 0): Voice[] =>
  notes.map((n, i) => ({ t: t0 + i * gap, d, f: N(n), v, type, k: 5 }));

export type SfxName = "click" | "plant" | "water" | "harvest" | "buy" | "levelup" | "quest" | "butterfly" | "error" | "bloom" | "place";

const SFX_DEFS: Record<SfxName, { voices: Voice[]; dur: number }> = {
  click: { dur: 0.1, voices: [{ t: 0, d: 0.08, f: 620, f2: 840, v: 0.35, k: 6 }] },
  plant: { dur: 0.45, voices: [{ t: 0, d: 0.16, f: 0, v: 0.6, type: "noise", lp: 0.07, k: 5 }, { t: 0, d: 0.15, f: 220, f2: 130, v: 0.4 }, ...arp(["E5", "A5"], 0.09, 0.25, 0.2, "tri", 0.12)] },
  water: { dur: 0.7, voices: [{ t: 0, d: 0.65, f: 0, v: 0.5, type: "noise", lp: 0.3, env: "pad" }, { t: 0.05, d: 0.3, f: 1100, f2: 600, v: 0.1, env: "pad" }] },
  harvest: { dur: 0.6, voices: arp(["C5", "E5", "G5", "C6"], 0.07, 0.3, 0.3, "tri") },
  buy: { dur: 0.5, voices: [{ t: 0, d: 0.12, f: N("B5"), v: 0.3, k: 6 }, { t: 0.09, d: 0.4, f: N("E6"), v: 0.3, k: 5 }] },
  levelup: { dur: 1.6, voices: [...arp(["C5", "E5", "G5", "C6", "E6", "G6"], 0.11, 0.35, 0.28, "tri"), ...["C5", "E5", "G5", "C6"].map((n) => ({ t: 0.75, d: 0.85, f: N(n), v: 0.14, type: "tri" as const, k: 3 }))] },
  quest: { dur: 0.7, voices: arp(["G5", "B5", "D6"], 0.1, 0.35, 0.28, "tri") },
  butterfly: { dur: 0.6, voices: arp(["G6", "C7", "E7", "G7"], 0.06, 0.25, 0.14, "sine") },
  error: { dur: 0.3, voices: [{ t: 0, d: 0.22, f: 200, f2: 150, v: 0.22, type: "square", k: 3 }] },
  bloom: { dur: 0.6, voices: arp(["G5", "D6"], 0.1, 0.4, 0.2, "sine") },
  place: { dur: 0.25, voices: [{ t: 0, d: 0.15, f: 170, f2: 90, v: 0.5 }, { t: 0, d: 0.06, f: 0, v: 0.4, type: "noise", lp: 0.15 }] },
};

const sfxCache: Partial<Record<SfxName, Howl>> = {};
let music: Howl | null = null;
let rain: Howl | null = null;
let rainWanted = false;
let musicWanted = false;

function getSfx(name: SfxName) {
  if (!sfxCache[name]) {
    const def = SFX_DEFS[name];
    sfxCache[name] = new Howl({ src: [toWavUri(render(def.voices, def.dur))], format: ["wav"] });
  }
  return sfxCache[name]!;
}

export function playSfx(name: SfxName, pitch = 1) {
  const { sfxOn, sfxVolume } = useGameStore.getState().settings;
  if (!sfxOn || sfxVolume <= 0) return;
  try {
    const h = getSfx(name);
    h.volume(sfxVolume);
    h.rate(pitch);
    h.play();
  } catch { /* audio unavailable */ }
}

function buildMusic() {
  const rnd = mulberry32(2024);
  const chords: { pad: string[]; arp: string[] }[] = [
    { pad: ["C3", "E3", "G3", "B3"], arp: ["C5", "D5", "E5", "G5", "A5", "E5"] },
    { pad: ["A2", "C3", "E3", "G3"], arp: ["A4", "C5", "E5", "G5", "A5", "D5"] },
    { pad: ["F2", "A2", "C3", "E3"], arp: ["F4", "A4", "C5", "E5", "G5", "A5"] },
    { pad: ["G2", "B2", "D3", "E3"], arp: ["G4", "B4", "D5", "E5", "G5", "A5"] },
  ];
  const CH = 6, voices: Voice[] = [];
  chords.forEach((c, ci) => {
    const t0 = ci * CH;
    c.pad.forEach((n) => voices.push({ t: t0, d: CH + 0.6, f: N(n), v: 0.07, type: "tri", env: "pad" }));
    voices.push({ t: t0, d: CH, f: N(c.pad[0]) / 2, v: 0.08, env: "pad" });
    for (let b = 0; b < 8; b++) {
      if (rnd() < 0.7) {
        const note = c.arp[Math.floor(rnd() * c.arp.length)];
        voices.push({ t: t0 + b * 0.75 + (rnd() < 0.3 ? 0.375 : 0), d: 1.6, f: N(note), v: 0.12, k: 5, a: 0.01 });
      }
    }
  });
  const total = CH * chords.length;
  const buf = render(voices, total + 0.6, 11);
  // wrap the tail around so the loop is seamless
  const loopLen = Math.floor(total * SR);
  const out = new Float32Array(loopLen);
  for (let i = 0; i < buf.length; i++) out[i % loopLen] += buf[i];
  return toWavUri(out);
}

export function startMusic() {
  musicWanted = true;
  const { musicOn } = useGameStore.getState().settings;
  if (!musicOn) return;
  try {
    if (!music) music = new Howl({ src: [buildMusic()], format: ["wav"], loop: true, volume: 0 });
    syncAudio();
    if (!music.playing()) music.play();
  } catch { /* ignore */ }
}

export function stopMusic() {
  musicWanted = false;
  music?.pause();
}

export function setRainAmbience(on: boolean) {
  rainWanted = on;
  syncAudio();
}

export function syncAudio() {
  const { musicOn, musicVolume, sfxOn, sfxVolume } = useGameStore.getState().settings;
  try {
    if (music) {
      music.volume(musicOn ? musicVolume * 0.6 : 0);
      if (!musicOn && music.playing()) music.pause();
      else if (musicOn && musicWanted && !music.playing()) music.play();
    } else if (musicOn && musicWanted) startMusic();

    const wantRain = rainWanted && sfxOn && sfxVolume > 0;
    if (wantRain) {
      if (!rain) {
        const n = Math.floor(3 * SR);
        const samples = render([{ t: 0, d: 3, f: 0, v: 0.5, type: "noise", lp: 0.12, env: "exp", k: 0, a: 0.001 }], 3, 5);
        for (let i = 0; i < n; i++) samples[i] *= 1; // keep loop simple: constant-level noise
        rain = new Howl({ src: [toWavUri(samples)], format: ["wav"], loop: true, volume: 0 });
      }
      rain.volume(sfxVolume * 0.25);
      if (!rain.playing()) rain.play();
    } else if (rain?.playing()) rain.pause();
  } catch { /* ignore */ }
}

let inited = false;
export function initAudio() {
  if (inited) return;
  inited = true;
  let prev = useGameStore.getState().settings;
  useGameStore.subscribe((s) => {
    if (s.settings !== prev) { prev = s.settings; syncAudio(); }
  });
}

export function toggleSound() {
  const { settings, patchSettings } = useGameStore.getState();
  const on = !(settings.musicOn || settings.sfxOn);
  patchSettings({ musicOn: on, sfxOn: on });
  if (on) startMusic();
}
