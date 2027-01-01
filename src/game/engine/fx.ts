import { TILE } from "../data/config";
import { useGameStore } from "../../store/gameStore";

/** Lightweight particle + floating text system shared by services (spawners) and the renderer (drawing). */
export interface Particle {
  x: number; y: number; vx: number; vy: number; life: number; max: number;
  kind: "drop" | "petal" | "spark" | "dust" | "coin"; color: string; size: number; rot: number; spin: number; g: number;
}
export interface FloatText { x: number; y: number; text: string; icon: "coin" | "petal" | "xp" | "none"; color: string; life: number; max: number }

export const particles: Particle[] = [];
export const floats: FloatText[] = [];

const reduced = () => useGameStore.getState().settings.reducedMotion;
export const tileCenter = (col: number, row: number) => ({ x: col * TILE + TILE / 2, y: row * TILE + TILE / 2 });

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const MAX_PARTICLES = 400;

function add(p: Particle) { if (particles.length < MAX_PARTICLES) particles.push(p); }

export function spawnDroplets(col: number, row: number) {
  const { x, y } = tileCenter(col, row);
  const n = reduced() ? 4 : 14;
  for (let i = 0; i < n; i++)
    add({ x: x + rnd(-14, 14), y: y - 34 + rnd(-4, 4), vx: rnd(-12, 12), vy: rnd(40, 90), life: 0, max: rnd(0.5, 0.8), kind: "drop", color: "#91B9C6", size: rnd(2.5, 4), rot: 0, spin: 0, g: 160 });
}

export function spawnBurst(col: number, row: number, colors: string[], n = 14, kind: Particle["kind"] = "petal") {
  const { x, y } = tileCenter(col, row);
  const count = reduced() ? Math.ceil(n / 3) : n;
  for (let i = 0; i < count; i++) {
    const a = rnd(0, Math.PI * 2), sp = rnd(30, 90);
    add({ x, y: y - 14, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0, max: rnd(0.7, 1.3), kind, color: colors[i % colors.length], size: rnd(3, 6), rot: rnd(0, 6), spin: rnd(-6, 6), g: 80 });
  }
}

export function spawnDust(col: number, row: number) {
  const { x, y } = tileCenter(col, row);
  const n = reduced() ? 3 : 8;
  for (let i = 0; i < n; i++)
    add({ x: x + rnd(-10, 10), y: y + 12, vx: rnd(-25, 25), vy: rnd(-35, -8), life: 0, max: rnd(0.4, 0.7), kind: "dust", color: "#B78D70", size: rnd(2.5, 4.5), rot: 0, spin: 0, g: 40 });
}

export function spawnSparks(x: number, y: number, colors: string[], n = 10) {
  const count = reduced() ? 3 : n;
  for (let i = 0; i < count; i++) {
    const a = rnd(0, Math.PI * 2), sp = rnd(20, 60);
    add({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: rnd(0.5, 1), kind: "spark", color: colors[i % colors.length], size: rnd(3, 6), rot: 0, spin: 0, g: 0 });
  }
}

export function spawnCoins(col: number, row: number, n = 5) {
  const { x, y } = tileCenter(col, row);
  const count = reduced() ? 2 : n;
  for (let i = 0; i < count; i++)
    add({ x, y: y - 20, vx: rnd(-40, 40), vy: rnd(-130, -80), life: 0, max: rnd(0.7, 1), kind: "coin", color: "#F2C14E", size: 4.5, rot: 0, spin: 0, g: 320 });
}

export function spawnFloat(x: number, y: number, text: string, icon: FloatText["icon"] = "none", color = "#536B50") {
  // stagger overlapping texts
  const overlap = floats.filter((f) => Math.abs(f.x - x) < 30 && Math.abs(f.y - y) < 16 && f.life < 0.4).length;
  floats.push({ x, y: y - overlap * 16, text, icon, color, life: 0, max: 1.5 });
}

export function spawnTileFloat(col: number, row: number, text: string, icon: FloatText["icon"] = "none", color?: string) {
  const { x, y } = tileCenter(col, row);
  spawnFloat(x, y - 30, text, icon, color);
}

export function stepFx(dt: number) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life += dt;
    if (p.life >= p.max) { particles.splice(i, 1); continue; }
    p.vy += p.g * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.spin * dt;
  }
  for (let i = floats.length - 1; i >= 0; i--) {
    const f = floats[i];
    f.life += dt;
    if (f.life >= f.max) floats.splice(i, 1);
  }
}

export function drawFx(ctx: CanvasRenderingContext2D) {
  for (const p of particles) {
    const t = p.life / p.max;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - t * t);
    ctx.translate(p.x, p.y);
    ctx.fillStyle = p.color;
    switch (p.kind) {
      case "drop":
        ctx.beginPath(); ctx.ellipse(0, 0, p.size * 0.6, p.size, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha *= 0.6; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-p.size * 0.2, -p.size * 0.3, p.size * 0.2, 0, 6.3); ctx.fill();
        break;
      case "petal":
        ctx.rotate(p.rot); ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(83,107,80,0.35)"; ctx.lineWidth = 0.8; ctx.stroke();
        break;
      case "spark": {
        const s = p.size * (1 - t * 0.5);
        ctx.beginPath();
        ctx.moveTo(0, -s); ctx.quadraticCurveTo(0, 0, s, 0); ctx.quadraticCurveTo(0, 0, 0, s); ctx.quadraticCurveTo(0, 0, -s, 0); ctx.quadraticCurveTo(0, 0, 0, -s);
        ctx.fill();
        break;
      }
      case "dust":
        ctx.beginPath(); ctx.arc(0, 0, p.size * (1 + t), 0, 6.3); ctx.fill();
        break;
      case "coin":
        ctx.beginPath(); ctx.arc(0, 0, p.size, 0, 6.3); ctx.fill();
        ctx.strokeStyle = "#B8862B"; ctx.lineWidth = 1.2; ctx.stroke();
        break;
    }
    ctx.restore();
  }
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (const f of floats) {
    const t = f.life / f.max;
    const y = f.y - t * 34;
    ctx.save();
    ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    ctx.font = "800 15px Nunito, 'Trebuchet MS', sans-serif";
    const w = ctx.measureText(f.text).width;
    const iconW = f.icon === "none" ? 0 : 16;
    const startX = f.x - (w + iconW) / 2;
    ctx.lineJoin = "round"; ctx.lineWidth = 4; ctx.strokeStyle = "#FFF9F0";
    ctx.textAlign = "left";
    ctx.strokeText(f.text, startX + iconW, y); ctx.fillStyle = f.color; ctx.fillText(f.text, startX + iconW, y);
    if (f.icon === "coin") {
      ctx.fillStyle = "#F2C14E"; ctx.strokeStyle = "#B8862B"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(startX + 6, y, 6, 0, 6.3); ctx.fill(); ctx.stroke();
    } else if (f.icon === "petal") {
      ctx.fillStyle = "#E9B8C7"; ctx.strokeStyle = "#B5607F"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(startX + 6, y, 6, 3.6, -0.6, 0, 6.3); ctx.fill(); ctx.stroke();
    } else if (f.icon === "xp") {
      ctx.fillStyle = "#91B9C6"; ctx.strokeStyle = "#4d7a89"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(startX + 6, y, 5.5, 0, 6.3); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
}
