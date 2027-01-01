import { FLOWERS } from "../data/flowers";
import { drawPlant } from "./flowerArt";
import { blob, paperPattern, smoothClosed, TAU, wash } from "./art";
import { mulberry32 } from "../utils/helpers";

interface Flower { x: number; y: number; i: number; s: number }

/** Illustrated storybook landscape for the title screen, with butterflies, clouds and falling petals. */
export class MenuScene {
  private ctx: CanvasRenderingContext2D;
  private w = 0; private h = 0; private dpr = 1;
  private bg: HTMLCanvasElement | null = null;
  private flowers: Flower[] = [];
  private raf = 0;
  private reduced = false;

  constructor(private canvas: HTMLCanvasElement, reduced: boolean) {
    this.ctx = canvas.getContext("2d")!;
    this.reduced = reduced;
  }

  setReduced(r: boolean) { this.reduced = r; }

  resize(w: number, h: number) {
    this.w = w; this.h = h;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * this.dpr); this.canvas.height = Math.round(h * this.dpr);
    this.canvas.style.width = `${w}px`; this.canvas.style.height = `${h}px`;
    this.buildBackground();
  }

  private hill(c: CanvasRenderingContext2D, baseY: number, amp: number, freq: number, phase: number, fill: string, rnd: () => number) {
    const pts: number[][] = [];
    const n = 16;
    pts.push([-30, this.h + 30]);
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * (this.w + 60) - 30;
      pts.push([x, baseY + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.3 + phase * 2) * amp * 0.35]);
    }
    pts.push([this.w + 30, this.h + 30]);
    smoothClosed(c, pts);
    wash(c, fill, "rgba(83,107,80,0.6)", 2);
    void rnd;
  }

  private buildBackground() {
    const { w, h } = this;
    const bg = document.createElement("canvas");
    bg.width = Math.round(w * this.dpr); bg.height = Math.round(h * this.dpr);
    const c = bg.getContext("2d")!;
    c.scale(this.dpr, this.dpr);
    const rnd = mulberry32(2025);

    const sky = c.createLinearGradient(0, 0, 0, h * 0.62);
    sky.addColorStop(0, "#BFDDE6"); sky.addColorStop(0.6, "#E4EFDF"); sky.addColorStop(1, "#FFF1CF");
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    // watercolour sky washes
    for (let i = 0; i < 14; i++) {
      c.globalAlpha = 0.12; c.fillStyle = i % 2 ? "#FFFFFF" : "#D8C6E9";
      blob(c, rnd() * w, rnd() * h * 0.45, 80 + rnd() * 140, 30 + rnd() * 50, i % 2 ? "#FFFFFF" : "#D8C6E9", rnd, { wob: 0.2, stroke: null, alpha: 0.18 });
    }
    c.globalAlpha = 1;

    // sun
    const sr = Math.min(w, h) * 0.075, sx = w * 0.82, sy = h * 0.17;
    const glow = c.createRadialGradient(sx, sy, sr * 0.6, sx, sy, sr * 4.2);
    glow.addColorStop(0, "rgba(255,236,170,0.65)"); glow.addColorStop(1, "rgba(255,236,170,0)");
    c.fillStyle = glow; c.fillRect(0, 0, w, h * 0.6);
    c.beginPath(); c.arc(sx, sy, sr, 0, TAU); wash(c, "#FFE7A0", "#D9A53B", 2.4);

    // hills
    this.hill(c, h * 0.5, h * 0.035, 0.006, 1, "#D0E3C8", rnd);
    // lavender stripes on far hill
    c.save(); c.lineCap = "round";
    for (let i = 0; i < 90; i++) {
      const x = rnd() * w, y = h * 0.5 + 10 + rnd() * h * 0.06;
      c.strokeStyle = rnd() < 0.5 ? "#B79BDB" : "#9C84C6"; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 1, y - 7 - rnd() * 5); c.stroke();
    }
    c.restore();
    this.hill(c, h * 0.6, h * 0.04, 0.0045, 3, "#B9D5B1", rnd);
    // trees on mid hill
    for (let i = 0; i < 7; i++) {
      const x = (i + 0.3 + rnd() * 0.4) * (w / 7), y = h * 0.6 + Math.sin(x * 0.0045 + 3) * h * 0.04 + 2;
      const s = Math.min(w, h) * (0.05 + rnd() * 0.03);
      c.save(); c.translate(x, y);
      roughTrunk(c, s); 
      [[-0.5, -1.5, 0.8], [0.5, -1.4, 0.75], [0, -2, 0.9]].forEach(([dx, dy, k], j) => blob(c, dx * s, dy * s, s * k, s * k * 0.85, ["#7BA874", "#8DB884", "#6F9A68"][j], rnd, { wob: 0.1, n: 9, stroke: "#536B50", lw: 1.6 }));
      c.restore();
    }
    // picket fence along the mid hill
    c.save();
    const fy = (x: number) => h * 0.665 + Math.sin(x * 0.0045 + 3) * h * 0.04;
    c.strokeStyle = "#8a6347"; c.lineWidth = 3; c.beginPath();
    for (let x = 0; x <= w; x += 8) { const y = fy(x) - 10; x === 0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
    for (let x = 6; x < w; x += 22) {
      const y = fy(x);
      c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x - 4, y - 18); c.lineTo(x, y - 23); c.lineTo(x + 4, y - 18); c.lineTo(x + 4, y); c.closePath(); wash(c, "#FFF9F0", "#B9A98A", 1.2);
    }
    c.restore();
    // foreground meadow
    this.hill(c, h * 0.74, h * 0.03, 0.0035, 5, "#A3CB9A", rnd);
    // winding path
    c.save();
    const pw = Math.min(w * 0.18, 150);
    const path: number[][] = [[w * 0.5 - pw * 0.4, h * 0.7], [w * 0.52 + pw * 0.2, h * 0.76], [w * 0.46, h * 0.84], [w * 0.5 - pw * 0.3, h + 20], [w * 0.5 + pw * 1.2, h + 20], [w * 0.55 + pw * 0.6, h * 0.84], [w * 0.57, h * 0.76], [w * 0.5 + pw * 0.4, h * 0.7]];
    smoothClosed(c, path); wash(c, "#EBDAAB", "#B99B63", 1.8);
    for (let i = 0; i < 16; i++) blob(c, w * 0.5 + (rnd() - 0.5) * pw * 0.9, h * (0.73 + i * 0.017), 8 + rnd() * 4, 5 + rnd() * 2, rnd() < 0.5 ? "#F6EBC8" : "#DDC995", rnd, { wob: 0.1, n: 7, stroke: "#B99B63", lw: 1 });
    c.restore();
    // grass tufts
    c.save(); c.lineCap = "round";
    for (let i = 0; i < 140; i++) {
      const x = rnd() * w, y = h * 0.72 + rnd() * h * 0.28;
      c.strokeStyle = rnd() < 0.5 ? "rgba(83,107,80,0.5)" : "rgba(111,154,104,0.8)"; c.lineWidth = 1.4;
      for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(x + k * 3, y); c.quadraticCurveTo(x + k * 4, y - 5, x + k * 6, y - 9 - rnd() * 4); c.stroke(); }
    }
    c.restore();

    c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = 0.6; c.fillStyle = paperPattern(c); c.fillRect(0, 0, w, h); c.restore();
    this.bg = bg;
    // flowers
    this.flowers = [];
    const count = Math.round(w / 38);
    for (let i = 0; i < count; i++) {
      const y = h * (0.76 + rnd() * 0.22);
      this.flowers.push({ x: rnd() * w, y, i: Math.floor(rnd() * FLOWERS.length), s: 0.9 + ((y - h * 0.76) / (h * 0.22)) * 1.3 });
    }
    this.flowers.sort((a, b) => a.y - b.y);
  }

  start() {
    const rnd = mulberry32(5);
    const petals = Array.from({ length: 30 }, () => ({ x: rnd(), y: rnd(), s: 0.02 + rnd() * 0.03, f: 0.04 + rnd() * 0.05, p: rnd() * 6, c: ["#E9B8C7", "#FFF9F0", "#D8C6E9", "#F3DFAC"][Math.floor(rnd() * 4)] }));
    const flies = Array.from({ length: 6 }, (_, i) => ({ p: rnd() * 6, sx: 0.12 + rnd() * 0.12, sy: 0.15 + rnd() * 0.1, cx: 0.15 + (i / 6) * 0.75, cy: 0.35 + rnd() * 0.3, c1: ["#E9B8C7", "#D8C6E9", "#F3DFAC", "#91B9C6", "#F4A261", "#E9B8C7"][i], c2: ["#B5607F", "#7C5FA8", "#C48F1E", "#4d7a89", "#B5651D", "#B5607F"][i] }));
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop);
      this.draw(now / 1000, petals, flies);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() { cancelAnimationFrame(this.raf); }

  private draw(t: number, petals: { x: number; y: number; s: number; f: number; p: number; c: string }[], flies: { p: number; sx: number; sy: number; cx: number; cy: number; c1: string; c2: string }[]) {
    const { ctx, w, h } = this;
    if (!this.bg) return;
    const mv = this.reduced ? 0 : 1;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.drawImage(this.bg, 0, 0, w, h);

    // clouds
    ctx.save(); ctx.fillStyle = "rgba(255,255,255,0.88)"; ctx.strokeStyle = "rgba(145,185,198,0.8)"; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const cx = ((t * 6 * mv + i * w * 0.4 + 80) % (w + 300)) - 150, cy = h * (0.1 + i * 0.09), s = Math.min(w, h) * 0.05 * (1 + i * 0.2);
      const puffs = [[0, 0, 1.3], [1.1, 0.2, 1], [-1.1, 0.25, 0.9], [0.4, -0.5, 0.9]];
      // outlines first, then fills, so overlapping puffs merge into one silhouette
      ctx.lineWidth = 4;
      puffs.forEach(([dx, dy, k]) => { ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, s * k, 0, TAU); ctx.stroke(); });
      puffs.forEach(([dx, dy, k]) => { ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, s * k - 1, 0, TAU); ctx.fill(); });
    }
    ctx.restore();

    // flowers
    const u = Math.min(1.5, h / 700);
    this.flowers.forEach((f, idx) => drawPlant(ctx, FLOWERS[f.i], 1, f.x, f.y, t, { seed: idx, mound: false, scale: f.s * u * 1.15, sway: mv }));

    // butterflies
    flies.forEach((b) => {
      const x = w * (b.cx + Math.sin(t * b.sx * mv + b.p) * 0.12 + Math.sin(t * b.sx * 2.3 + b.p) * 0.03);
      const y = h * (b.cy + Math.sin(t * b.sy * mv + b.p * 2) * 0.1);
      const dx = Math.cos(t * b.sx * mv + b.p);
      const flap = Math.abs(Math.sin(t * 12 * (mv ? 1 : 0.2) + b.p)) * 0.85 + 0.15;
      ctx.save(); ctx.translate(x, y); ctx.rotate(dx * 0.25); ctx.scale(1.5 * u + 0.4, 1.5 * u + 0.4);
      ctx.strokeStyle = "rgba(60,45,40,0.7)"; ctx.lineWidth = 1;
      [-1, 1].forEach((side) => {
        ctx.save(); ctx.scale(side * flap, 1);
        ctx.fillStyle = b.c1; ctx.beginPath(); ctx.ellipse(7, -5, 8, 6, -0.4, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = b.c2; ctx.beginPath(); ctx.ellipse(5, 4, 5.5, 4, 0.5, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.restore();
      });
      ctx.fillStyle = "#4a3a34"; ctx.beginPath(); ctx.ellipse(0, 0, 1.8, 6.5, 0, 0, TAU); ctx.fill();
      ctx.restore();
    });

    // petals
    if (mv) petals.forEach((p) => {
      const x = (((p.x + t * p.s + Math.sin(t * 0.8 + p.p) * 0.03) % 1.1) + 1.1) % 1.1 * w - 0.05 * w;
      const y = (((p.y + t * p.f) % 1.1) * h) - 0.05 * h;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.4 + p.p); ctx.fillStyle = p.c; ctx.strokeStyle = "rgba(83,107,80,0.35)"; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.ellipse(0, 0, 6, 3.4, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
    });

  }
}

function roughTrunk(c: CanvasRenderingContext2D, s: number) {
  c.beginPath(); c.moveTo(-s * 0.12, 0); c.lineTo(-s * 0.09, -s * 0.9); c.lineTo(s * 0.09, -s * 0.9); c.lineTo(s * 0.13, 0); c.closePath();
  wash(c, "#A57B5C", "#6e4d37", 1.4);
}
