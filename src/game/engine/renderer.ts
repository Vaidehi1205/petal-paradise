import { GRID_COLS, GRID_ROWS, TILE, WORLD_H, WORLD_W } from "../data/config";
import { FLOWER_MAP } from "../data/flowers";
import { DECO_MAP } from "../data/items";
import { TILES } from "../data/map";
import { useGameStore } from "../../store/gameStore";
import { useGardenStore } from "../../store/gardenStore";
import { useFeatureStore } from "../../store/featureStore";
import { useUIStore } from "../../store/uiStore";
import { canBeWatered, isReady, plantProgress, plantStage } from "../systems/growth";
import { checkPlant } from "../../services/planting";
import { checkWater } from "../../services/watering";
import { checkHarvest } from "../../services/harvesting";
import { checkPlaceDeco, decoAt } from "../../services/decorations";
import { playSfx } from "../../services/audio";
import { drawTerrain, LAYER_H, LAYER_W, MARGIN, paperPattern, roughLine, sparkle, TAU } from "./art";
import { drawDeco } from "./decoArt";
import { drawPlant } from "./flowerArt";
import { drawFx, particles, spawnBurst, stepFx } from "./fx";
import { butterflies, updateButterflies, type Butterfly } from "./world";
import { mulberry32 } from "../utils/helpers";

const waterTiles: [number, number][] = [];
TILES.forEach((row, r) => row.forEach((t, c) => { if (t.kind === "water") waterTiles.push([c, r]); }));

const RAIN = (() => {
  const rnd = mulberry32(77);
  return Array.from({ length: 140 }, () => ({ x: rnd() * (WORLD_W + 120), y: rnd() * WORLD_H, s: 380 + rnd() * 220, l: 9 + rnd() * 9 }));
})();
const DRIFT = (() => {
  const rnd = mulberry32(31);
  return Array.from({ length: 12 }, (_, i) => ({ x: rnd() * WORLD_W, y: rnd() * WORLD_H, s: 10 + rnd() * 14, f: 14 + rnd() * 14, c: ["#E9B8C7", "#FFF9F0", "#D8C6E9"][i % 3], p: rnd() * 6 }));
})();

export class GardenRenderer {
  private ctx: CanvasRenderingContext2D;
  private dpr = 1;
  private cssW = 0; private cssH = 0;
  private scale = 1; private offX = 0; private offY = 0;
  private layer: HTMLCanvasElement | null = null;
  private layerKey = "";
  private lastResize = 0;
  private raf = 0;
  private last = 0;
  private lastStage = new Map<string, number>();
  private bloomAt = new Map<string, number>();

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
  }

  resize(w: number, h: number) {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.cssW = w; this.cssH = h;
    this.canvas.width = Math.max(1, Math.round(w * this.dpr));
    this.canvas.height = Math.max(1, Math.round(h * this.dpr));
    this.canvas.style.width = `${w}px`; this.canvas.style.height = `${h}px`;
    const pad = 8;
    this.scale = Math.max(0.2, Math.min((w - pad * 2) / LAYER_W, (h - pad * 2) / LAYER_H));
    this.offX = (w - LAYER_W * this.scale) / 2;
    this.offY = (h - LAYER_H * this.scale) / 2;
    this.lastResize = performance.now();
  }

  /** client coordinates -> logical world pixels */
  toWorld(clientX: number, clientY: number) {
    const r = this.canvas.getBoundingClientRect();
    return { x: (clientX - r.left - this.offX) / this.scale - MARGIN, y: (clientY - r.top - this.offY) / this.scale - MARGIN };
  }

  start() {
    this.last = performance.now();
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.frame(now, dt);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() { cancelAnimationFrame(this.raf); this.raf = 0; }

  private ensureLayer(now: number) {
    const unlocked = useGameStore.getState().progress.unlockedAreas;
    const key = `${Math.round(this.scale * this.dpr * 50)}|${[...unlocked].sort().join(",")}`;
    if (key === this.layerKey && this.layer) return;
    // while the window is being resized, keep stretching the old layer
    if (this.layer && now - this.lastResize < 160 && this.layerKey.split("|")[1] === key.split("|")[1]) return;
    const s = this.scale * this.dpr;
    const c = this.layer ?? document.createElement("canvas");
    c.width = Math.ceil(LAYER_W * s); c.height = Math.ceil(LAYER_H * s);
    const lctx = c.getContext("2d")!;
    lctx.setTransform(s, 0, 0, s, 0, 0);
    drawTerrain(lctx, new Set(unlocked));
    this.layer = c;
    this.layerKey = key;
  }

  private base: HTMLCanvasElement | null = null;
  private baseKey = "";

  private ensureBase() {
    if (!this.layer) return;
    const key = `${this.cssW}x${this.cssH}|${this.dpr}|${this.layerKey}|${this.layer.width}`;
    if (key === this.baseKey && this.base) return;
    const c = this.base ?? document.createElement("canvas");
    c.width = this.canvas.width; c.height = this.canvas.height;
    const b = c.getContext("2d")!;
    b.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    b.fillStyle = "#E3D2AE"; b.fillRect(0, 0, this.cssW, this.cssH);
    b.save(); b.globalAlpha = 0.5; b.globalCompositeOperation = "multiply"; b.fillStyle = paperPattern(b); b.fillRect(0, 0, this.cssW, this.cssH); b.restore();
    b.save();
    b.shadowColor = "rgba(90,65,30,0.38)"; b.shadowBlur = 20; b.shadowOffsetY = 6;
    b.drawImage(this.layer, this.offX, this.offY, LAYER_W * this.scale, LAYER_H * this.scale);
    b.restore();
    this.base = c; this.baseKey = key;
  }

  private frame(now: number, dt: number) {
    if (!this.cssW) return;
    const ctx = this.ctx;
    const t = now / 1000;
    const reduced = useGameStore.getState().settings.reducedMotion;
    const wallNow = Date.now();
    updateButterflies(dt, wallNow);
    stepFx(dt);
    this.ensureLayer(now);

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    // table + painted page are pre-rendered (expensive blend/shadow ops only run on resize / unlock)
    this.ensureBase();
    if (this.base) ctx.drawImage(this.base, 0, 0, this.cssW, this.cssH);

    ctx.save();
    ctx.translate(this.offX + MARGIN * this.scale, this.offY + MARGIN * this.scale);
    ctx.scale(this.scale, this.scale);
    ctx.beginPath(); ctx.rect(-MARGIN, -MARGIN, LAYER_W, LAYER_H); ctx.clip();

    this.drawWater(ctx, t);
    this.drawScene(ctx, t, wallNow, reduced);
    this.drawHover(ctx, t);
    drawFx(ctx);
    this.drawWeather(ctx, t, reduced);
    ctx.restore();
  }

  private drawWater(ctx: CanvasRenderingContext2D, t: number) {
    ctx.save(); ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 1.6; ctx.lineCap = "round";
    waterTiles.forEach(([c, r], i) => {
      const k = (t * 0.35 + i * 0.27) % 1;
      ctx.globalAlpha = Math.sin(k * Math.PI) * 0.8;
      ctx.beginPath(); ctx.ellipse(c * TILE + 20 + (i % 3) * 10, r * TILE + 22 + (i % 2) * 20, 5 + k * 12, 2 + k * 5, 0, 0, TAU); ctx.stroke();
    });
    ctx.restore();
  }

  private drawScene(ctx: CanvasRenderingContext2D, t: number, wallNow: number, reduced: boolean) {
    const { plants, decorations, weather } = useGardenStore.getState();
    const toolWater = useUIStore.getState().tool === "water";
    const items: { y: number; draw: () => void }[] = [];
    const glow = weather.type === "rainy" ? 0.55 : weather.type === "cloudy" ? 0.4 : 0.12;
    const seen = new Set<string>();

    for (const [key, p] of Object.entries(plants)) {
      seen.add(key);
      const def = FLOWER_MAP[p.flowerId];
      if (!def) continue;
      const prog = plantProgress(p, wallNow);
      const stage = plantStage(p, wallNow);
      const prev = this.lastStage.get(key);
      if (prev !== undefined && prev < 3 && stage === 3) {
        this.bloomAt.set(key, wallNow);
        spawnBurst(p.col, p.row, [def.petal, "#FFF9F0", def.petalEdge], 12);
        playSfx("bloom");
      }
      this.lastStage.set(key, stage);
      const bloomT = this.bloomAt.get(key);
      const pop = bloomT !== undefined && wallNow - bloomT < 800 ? (wallNow - bloomT) / 800 : undefined;
      const cx = p.col * TILE + TILE / 2, cy = p.row * TILE + TILE / 2 + 16;
      const wet = p.wateredStage === stage && stage < 3;
      items.push({
        y: cy,
        draw: () => {
          drawPlant(ctx, def, prog, cx, cy, t, { seed: p.col * 13 + p.row * 7, wet, sway: reduced ? 0 : 1, pop });
          if (prog >= 1) {
            const b = Math.sin(t * 3 + p.col) * 2;
            sparkle(ctx, cx + 15, cy - 52 + b, 4.5, "#FFF3B0", 0.65 + 0.35 * Math.sin(t * 4 + p.row));
            sparkle(ctx, cx - 16, cy - 38 - b, 3, "#FFFFFF", 0.6);
          } else if (toolWater && canBeWatered(p, wallNow)) {
            const b = Math.sin(t * 4 + p.col) * 2;
            ctx.save(); ctx.fillStyle = "#91B9C6"; ctx.strokeStyle = "#4d7a89"; ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.moveTo(cx, cy - 58 + b); ctx.quadraticCurveTo(cx + 7, cy - 48 + b, cx, cy - 44 + b); ctx.quadraticCurveTo(cx - 7, cy - 48 + b, cx, cy - 58 + b); ctx.fill(); ctx.stroke(); ctx.restore();
          }
        },
      });
    }
    for (const k of [...this.lastStage.keys()]) if (!seen.has(k)) { this.lastStage.delete(k); this.bloomAt.delete(k); }

    for (const d of decorations) {
      const def = DECO_MAP[d.defId];
      if (!def) continue;
      items.push({ y: (d.row + def.h) * TILE - 8, draw: () => drawDeco(ctx, d.defId, d.col * TILE, d.row * TILE, def.w * TILE, def.h * TILE, t, glow) });
    }

    for (const pet of useFeatureStore.getState().pets) {
      const seed = [...pet.id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
      const walkX = reduced ? 0 : Math.sin(t * 0.22 + seed) * 18;
      const walkY = reduced ? 0 : Math.sin(t * 0.9 + seed) * 2;
      const x = pet.x + walkX;
      const y = pet.y + walkY;
      items.push({
        y,
        draw: () => {
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(reduced ? 1 : 1 + Math.sin(t * 1.8 + seed) * 0.015, 1);
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = "30px serif";
          ctx.fillText(pet.species === "kitten" ? "🐱" : pet.species === "puppy" ? "🐶" : pet.species === "hedgehog" ? "🦔" : "🐰", 0, 0);
          if (pet.accessories[0]) {
            ctx.font = "16px serif";
            ctx.fillText(pet.accessories[0] === "flower_crown" ? "🌼" : pet.accessories[0] === "pink_bow" ? "🎀" : pet.accessories[0] === "blue_scarf" ? "🧣" : pet.accessories[0] === "leaf_hat" ? "🍀" : "🔔", 14, -20);
          }
          ctx.restore();
        },
      });
    }

    items.sort((a, b) => a.y - b.y);
    items.forEach((i) => i.draw());

    for (const b of butterflies) this.drawButterfly(ctx, b, t);
  }

  private drawButterfly(ctx: CanvasRenderingContext2D, b: Butterfly, t: number) {
    const flap = Math.abs(Math.sin(t * 14 + b.phase)) * 0.85 + 0.15;
    const alpha = b.collected ? Math.max(0, 1 - (Date.now() - b.collectedAt) / 1400) : 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(b.x, b.y);
    if (!b.collected) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 4 + b.phase);
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
      g.addColorStop(0, `rgba(255,243,176,${0.35 * pulse + 0.15})`); g.addColorStop(1, "rgba(255,243,176,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.fill();
    }
    ctx.rotate(Math.atan2(b.vy, b.vx) * 0.15);
    ctx.strokeStyle = "rgba(60,45,40,0.7)"; ctx.lineWidth = 1;
    [-1, 1].forEach((side) => {
      ctx.save(); ctx.scale(side * flap, 1);
      ctx.fillStyle = b.wing; ctx.beginPath(); ctx.ellipse(7, -5, 8, 6, -0.4, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = b.wing2; ctx.beginPath(); ctx.ellipse(5, 4, 5.5, 4, 0.5, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.beginPath(); ctx.arc(9, -6, 1.5, 0, TAU); ctx.fill();
      ctx.restore();
    });
    ctx.fillStyle = "#4a3a34"; ctx.beginPath(); ctx.ellipse(0, 0, 1.8, 6.5, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = "#4a3a34"; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(-2, -11, -4, -11); ctx.moveTo(0, -6); ctx.quadraticCurveTo(2, -11, 4, -11); ctx.stroke();
    ctx.restore();
  }

  private drawHover(ctx: CanvasRenderingContext2D, t: number) {
    const ui = useUIStore.getState();
    const settings = useGameStore.getState().settings;
    if (settings.showGrid) {
      ctx.save(); ctx.strokeStyle = "rgba(83,107,80,0.25)"; ctx.lineWidth = 1; ctx.setLineDash([4, 5]);
      for (let c = 0; c <= GRID_COLS; c++) { ctx.beginPath(); ctx.moveTo(c * TILE, 0); ctx.lineTo(c * TILE, WORLD_H); ctx.stroke(); }
      for (let r = 0; r <= GRID_ROWS; r++) { ctx.beginPath(); ctx.moveTo(0, r * TILE); ctx.lineTo(WORLD_W, r * TILE); ctx.stroke(); }
      ctx.restore();
    }
    const h = ui.hover;
    if (!h) return;
    const { col, row } = h;
    let color: string | null = null;
    let w = 1, hh = 1, x = col, y = row;
    const pulse = 0.6 + 0.4 * Math.sin(t * 6);

    if (ui.tool === "plant") {
      const ok = checkPlant(col, row);
      if (ok.ok) {
        color = "#6fae62";
        const def = FLOWER_MAP[ui.selectedSeed ?? ""];
        if (def) { ctx.save(); ctx.globalAlpha = 0.55; drawPlant(ctx, def, 0.2, col * TILE + TILE / 2, row * TILE + TILE / 2 + 16, t, { sway: 0 }); ctx.restore(); }
      } else if (TILES[row][col].kind === "soil") color = "#c9695f";
    } else if (ui.tool === "water") {
      if (checkWater(col, row).ok) color = "#4f9ab5"; else if (useGardenStore.getState().plants[`${col},${row}`]) color = "#a9a9a0";
    } else if (ui.tool === "harvest") {
      if (checkHarvest(col, row).ok) color = "#e0a52b"; else if (useGardenStore.getState().plants[`${col},${row}`]) color = "#a9a9a0";
    } else if (ui.tool === "decorate") {
      const existing = decoAt(col, row);
      if (ui.decoMode === "remove" || !ui.selectedDeco) {
        if (existing) { const d = DECO_MAP[existing.defId]; x = existing.col; y = existing.row; w = d.w; hh = d.h; color = ui.decoMode === "remove" ? "#c9695f" : "#e0a52b"; }
      } else {
        const d = DECO_MAP[ui.selectedDeco];
        w = d.w; hh = d.h;
        if (existing) { x = existing.col; y = existing.row; const ed = DECO_MAP[existing.defId]; w = ed.w; hh = ed.h; color = "#e0a52b"; }
        else {
          const ok = checkPlaceDeco(ui.selectedDeco, col, row);
          color = ok.ok ? "#6fae62" : "#c9695f";
          ctx.save(); ctx.globalAlpha = ok.ok ? 0.65 : 0.3; drawDeco(ctx, ui.selectedDeco, col * TILE, row * TILE, d.w * TILE, d.h * TILE, t, 0.2); ctx.restore();
        }
      }
    }
    if (!color) {
      ctx.save(); ctx.strokeStyle = "rgba(83,107,80,0.35)"; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
      ctx.strokeRect(col * TILE + 4, row * TILE + 4, TILE - 8, TILE - 8); ctx.restore();
      return;
    }
    ctx.save();
    ctx.fillStyle = color; ctx.globalAlpha = 0.16 * pulse + 0.06;
    ctx.beginPath(); ctx.roundRect(x * TILE + 3, y * TILE + 3, w * TILE - 6, hh * TILE - 6, 14); ctx.fill();
    ctx.globalAlpha = 0.95; ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.setLineDash([9, 6]); ctx.lineDashOffset = -t * 10;
    ctx.beginPath(); ctx.roundRect(x * TILE + 3, y * TILE + 3, w * TILE - 6, hh * TILE - 6, 14); ctx.stroke();
    ctx.restore();
  }

  private drawWeather(ctx: CanvasRenderingContext2D, t: number, reduced: boolean) {
    const w = useGardenStore.getState().weather;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, WORLD_W, WORLD_H); ctx.clip();
    if (w.type === "sunny") {
      ctx.fillStyle = "rgba(255,214,140,0.12)"; ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      const g = ctx.createRadialGradient(80, -20, 10, 80, -20, 420);
      g.addColorStop(0, "rgba(255,238,170,0.38)"); g.addColorStop(1, "rgba(255,238,170,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    } else if (w.type === "cloudy") {
      ctx.fillStyle = "rgba(115,130,155,0.14)"; ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    } else {
      ctx.fillStyle = "rgba(70,95,135,0.22)"; ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }
    if (w.type !== "sunny" || !reduced) {
      // drifting cloud shadows
      ctx.fillStyle = w.type === "sunny" ? "rgba(70,90,110,0.06)" : "rgba(50,65,90,0.11)";
      for (let i = 0; i < 3; i++) {
        const x = ((t * (reduced ? 0 : 9) + i * 330) % (WORLD_W + 400)) - 200;
        ctx.beginPath(); ctx.ellipse(x, 120 + i * 150, 150, 55, 0, 0, TAU); ctx.fill();
      }
    }
    if (w.type === "rainy") {
      ctx.strokeStyle = "rgba(210,232,245,0.7)"; ctx.lineWidth = 1.3; ctx.lineCap = "round";
      ctx.beginPath();
      for (const d of RAIN) {
        const y = (d.y + t * d.s) % (WORLD_H + 20), x = (d.x - t * d.s * 0.2) % (WORLD_W + 120);
        ctx.moveTo(x, y); ctx.lineTo(x - d.l * 0.2, y + d.l);
      }
      ctx.stroke();
    }
    if (w.special === "rainbow" && w.specialUntil > Date.now()) {
      const cols = ["#E58f8f", "#F4C07A", "#F3E39A", "#B9D5B1", "#91B9C6", "#B7A4E0"];
      ctx.globalAlpha = 0.3; ctx.lineWidth = 9;
      cols.forEach((c, i) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(WORLD_W * 0.62, WORLD_H + 140, 400 - i * 9, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); });
      ctx.globalAlpha = 1;
    }
    if (!reduced) {
      // drifting petals
      for (const p of DRIFT) {
        const x = ((p.x + t * p.s + Math.sin(t + p.p) * 24) % (WORLD_W + 40)) - 20;
        const y = ((p.y + t * p.f) % (WORLD_H + 40)) - 20;
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.2 + p.p); ctx.globalAlpha = 0.85; ctx.fillStyle = p.c; ctx.strokeStyle = "rgba(83,107,80,0.35)"; ctx.lineWidth = 0.7;
        ctx.beginPath(); ctx.ellipse(0, 0, 4.4, 2.5, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    }
    ctx.restore();
    void roughLine; void isReady; void particles;
  }
}
