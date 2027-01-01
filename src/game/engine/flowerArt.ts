import type { FlowerDef, FlowerStyle } from "../data/flowers";
import { blob, leaf, TAU, type Rnd, wash } from "./art";
import { clamp, mulberry32, shade } from "../utils/helpers";

export interface PlantOpts {
  sway?: number; // multiplier for wind sway (0 = none)
  pop?: number; // 0..1 blooming animation
  seed?: number;
  wet?: boolean;
  scale?: number;
  mound?: boolean;
}

const BLOOM_HEIGHT: Record<FlowerStyle, number> = {
  daisy: 34, tulip: 32, sunflower: 44, lavender: 36, cosmos: 38, bluebell: 36, rose: 34, orchid: 38, moonflower: 40, cherry: 40,
};

const easeOutBack = (t: number) => { const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

function petalRing(ctx: CanvasRenderingContext2D, n: number, len: number, wid: number, startR: number, fill: string, edge: string, rot: number, rnd: Rnd) {
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU;
    ctx.save();
    ctx.rotate(a);
    blob(ctx, startR + len / 2, 0, len / 2, wid, i % 2 ? shade(fill, -0.04) : fill, rnd, { wob: 0.07, n: 7, stroke: edge, lw: 1.1 });
    ctx.restore();
  }
}

function centerDisc(ctx: CanvasRenderingContext2D, r: number, fill: string, rnd: Rnd, dots = false) {
  blob(ctx, 0, 0, r, r, fill, rnd, { wob: 0.05, n: 9, stroke: shade(fill, -0.45), lw: 1.3 });
  if (dots) {
    ctx.fillStyle = shade(fill, -0.35);
    for (let i = 0; i < 12; i++) { const a = i * 2.4, d = (i / 12) * r * 0.8; ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d, 0.9, 0, TAU); ctx.fill(); }
  } else {
    ctx.fillStyle = "rgba(255,255,255,0.45)"; ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.3, r * 0.28, 0, TAU); ctx.fill();
  }
}

function bell(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, def: FlowerDef, rnd: Rnd) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(-s * 0.35, -s * 0.55);
  ctx.quadraticCurveTo(0, -s * 0.9, s * 0.35, -s * 0.55);
  ctx.quadraticCurveTo(s * 0.5, s * 0.1, s * 0.7, s * 0.5);
  ctx.quadraticCurveTo(s * 0.35, s * 0.62, 0, s * 0.48);
  ctx.quadraticCurveTo(-s * 0.35, s * 0.62, -s * 0.7, s * 0.5);
  ctx.quadraticCurveTo(-s * 0.5, s * 0.1, -s * 0.35, -s * 0.55);
  wash(ctx, def.petal, def.petalEdge, 1.2);
  ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-s * 0.15, -s * 0.4); ctx.quadraticCurveTo(-s * 0.25, 0, -s * 0.3, s * 0.3); ctx.stroke();
  void rnd;
  ctx.restore();
}

function drawHead(ctx: CanvasRenderingContext2D, def: FlowerDef, t: number, rnd: Rnd) {
  const { petal, petalEdge, center } = def;
  switch (def.style) {
    case "daisy":
      petalRing(ctx, 12, 12, 3.4, 3, petal, petalEdge, 0.1, rnd);
      centerDisc(ctx, 5.4, center, rnd);
      break;
    case "sunflower":
      petalRing(ctx, 14, 11, 3.6, 6, shade(petal, -0.06), petalEdge, 0.2, rnd);
      petalRing(ctx, 14, 10, 3.4, 6, petal, petalEdge, 0.2 + TAU / 28, rnd);
      centerDisc(ctx, 8.4, center, rnd, true);
      break;
    case "cosmos":
      petalRing(ctx, 8, 12, 5.2, 1.5, petal, petalEdge, 0.3, rnd);
      centerDisc(ctx, 3.6, center, rnd);
      break;
    case "tulip": {
      blob(ctx, -5.5, -5, 5.5, 10, shade(petal, -0.1), rnd, { wob: 0.06, n: 8, stroke: petalEdge });
      blob(ctx, 5.5, -5, 5.5, 10, shade(petal, -0.1), rnd, { wob: 0.06, n: 8, stroke: petalEdge });
      blob(ctx, 0, -6, 6, 11.5, petal, rnd, { wob: 0.05, n: 8, stroke: petalEdge });
      ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-2, -12); ctx.quadraticCurveTo(-3.5, -6, -2, 0); ctx.stroke();
      break;
    }
    case "lavender": {
      for (let i = 0; i < 9; i++) {
        const y = -i * 2.9 + 4, w = 4.2 - i * 0.28;
        const sw = Math.sin(i * 1.7) * 1.2;
        blob(ctx, -w * 0.7 + sw, y, w, 2.6, i % 2 ? petal : shade(petal, -0.12), rnd, { wob: 0.1, n: 6, stroke: petalEdge, lw: 0.9 });
        blob(ctx, w * 0.7 + sw, y - 1.3, w, 2.6, i % 2 ? shade(petal, 0.08) : petal, rnd, { wob: 0.1, n: 6, stroke: petalEdge, lw: 0.9 });
      }
      break;
    }
    case "bluebell": {
      ctx.strokeStyle = "#536B50"; ctx.lineWidth = 2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(3, -10, 12, -9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(-3, -12, -11, -12); ctx.stroke();
      bell(ctx, 12, -3, 9, def, rnd);
      bell(ctx, -11, -6, 8, def, rnd);
      bell(ctx, 1, 2, 9, def, rnd);
      break;
    }
    case "rose": {
      blob(ctx, 0, 0, 12.5, 11.5, shade(petal, -0.12), rnd, { wob: 0.05, n: 10, stroke: petalEdge });
      blob(ctx, 0, -0.5, 9.5, 8.8, petal, rnd, { wob: 0.06, n: 9, stroke: petalEdge });
      blob(ctx, 0.5, -0.5, 6.5, 6, shade(petal, 0.08), rnd, { wob: 0.07, n: 8, stroke: petalEdge });
      blob(ctx, 0, 0, 3.4, 3.2, shade(petal, -0.1), rnd, { wob: 0.1, n: 7, stroke: petalEdge });
      ctx.strokeStyle = petalEdge; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(0, 0, 6, 0.4, 3.9); ctx.stroke(); ctx.beginPath(); ctx.arc(0.5, 0, 8.6, 3.5, 6.8); ctx.stroke();
      break;
    }
    case "orchid": {
      [-0.9, 0, 0.9].forEach((a) => { ctx.save(); ctx.rotate(a); ctx.translate(0, -2); blob(ctx, 0, -8, 4.2, 9.5, petal, rnd, { wob: 0.05, n: 8, stroke: petalEdge, lw: 1.1 }); ctx.restore(); });
      blob(ctx, -9, 2, 8.5, 5.5, shade(petal, 0.02), rnd, { wob: 0.05, n: 8, stroke: petalEdge, lw: 1.1 });
      blob(ctx, 9, 2, 8.5, 5.5, shade(petal, 0.02), rnd, { wob: 0.05, n: 8, stroke: petalEdge, lw: 1.1 });
      blob(ctx, 0, 6, 4.8, 5, center, rnd, { wob: 0.06, n: 8, stroke: shade(center, -0.4), lw: 1.1 });
      ctx.fillStyle = "#F3DFAC"; ctx.beginPath(); ctx.arc(0, 1, 2, 0, TAU); ctx.fill();
      break;
    }
    case "moonflower": {
      const pulse = 0.3 + 0.12 * Math.sin(t * 2);
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
      g.addColorStop(0, `rgba(255,243,176,${pulse + 0.15})`); g.addColorStop(1, "rgba(255,243,176,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill();
      petalRing(ctx, 10, 15, 3.1, 3, petal, petalEdge, 0, rnd);
      petalRing(ctx, 10, 10, 2.8, 2, shade(petal, 0.1), petalEdge, TAU / 20, rnd);
      centerDisc(ctx, 4, center, rnd);
      break;
    }
    case "cherry": {
      const spots: [number, number, number][] = [[-11, 5, 0.3], [0, -7, 0.9], [11, 3, 0.1], [-3, 10, 1.4]];
      ctx.strokeStyle = "#7b5a3f"; ctx.lineWidth = 2; ctx.lineCap = "round";
      spots.forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(0, 8); ctx.quadraticCurveTo(x * 0.4, y * 0.5 + 2, x, y); ctx.stroke(); });
      spots.forEach(([x, y, r]) => {
        ctx.save(); ctx.translate(x, y);
        petalRing(ctx, 5, 6.5, 3.4, 1.2, petal, petalEdge, r, rnd);
        ctx.fillStyle = center; ctx.beginPath(); ctx.arc(0, 0, 1.8, 0, TAU); ctx.fill();
        ctx.restore();
      });
      break;
    }
  }
}

/**
 * Draws a plant at base position (x, y). `p` is growth progress 0..1:
 * <0.15 seed, <0.45 sprout, <1 growing plant, 1 = full bloom.
 */
export function drawPlant(ctx: CanvasRenderingContext2D, def: FlowerDef, p: number, x: number, y: number, t: number, o: PlantOpts = {}) {
  const rnd = mulberry32((o.seed ?? 1) * 7919 + 13);
  ctx.save();
  ctx.translate(x, y);
  if (o.scale) ctx.scale(o.scale, o.scale);

  if (o.mound !== false) blob(ctx, 0, 2, 17, 7, o.wet ? "#8a644b" : "#a07860", rnd, { wob: 0.1, n: 8, stroke: "#6e4d37", lw: 1.2 });

  if (p < 0.15) {
    // seed
    ctx.save(); ctx.rotate(-0.3);
    blob(ctx, 0, -2, 4.4, 2.8, "#7a5439", rnd, { wob: 0.08, n: 7, stroke: "#4a3223", lw: 1 });
    ctx.restore();
    if (p > 0.09) { ctx.strokeStyle = "#7FAE78"; ctx.lineWidth = 1.8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(0, -3 - (p - 0.09) * 60); ctx.stroke(); }
  } else {
    const mul = BLOOM_HEIGHT[def.style] / 36;
    let h: number, leafLen: number, leafN: number, bud = 0;
    if (p < 0.45) { const k = (p - 0.15) / 0.3; h = 8 + 14 * k; leafLen = 6 + 4 * k; leafN = 2; }
    else if (p < 1) { const k = (p - 0.45) / 0.55; h = 22 + 13 * k; leafLen = 10 + 4 * k; leafN = 4; bud = 2 + 4 * k; }
    else { h = 36; leafLen = 15; leafN = 4; }
    h *= mul;
    const sway = Math.sin(t * 1.6 + (o.seed ?? 0) * 1.3) * (p >= 1 ? 2.6 : 1.4) * (o.sway ?? 1);

    ctx.lineCap = "round";
    ctx.strokeStyle = "#536B50"; ctx.lineWidth = def.style === "sunflower" ? 4.4 : 3.4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sway * 0.15, -h * 0.5, sway, -h); ctx.stroke();
    ctx.strokeStyle = "#8DB884"; ctx.lineWidth = def.style === "sunflower" ? 2.2 : 1.6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sway * 0.15, -h * 0.5, sway, -h); ctx.stroke();

    for (let i = 0; i < leafN; i++) {
      const f = 0.18 + i * 0.2, side = i % 2 ? 1 : -1;
      const lx = sway * f * f, ly = -h * f;
      leaf(ctx, lx, ly, side > 0 ? -0.5 : Math.PI + 0.5, leafLen * (1 - i * 0.08), leafLen * 0.3, i % 2 ? "#8DB884" : "#7FAE78");
    }
    ctx.save();
    ctx.translate(sway, -h);
    if (p >= 1) {
      const pop = o.pop === undefined ? 1 : easeOutBack(clamp(o.pop, 0, 1));
      const s = Math.max(0.01, pop);
      ctx.scale(s, s);
      ctx.rotate(sway * 0.03);
      drawHead(ctx, def, t, rnd);
    } else if (bud > 0) {
      blob(ctx, 0, -bud * 0.4, bud * 0.8, bud, shade(def.petal, -0.08), rnd, { wob: 0.06, n: 7, stroke: def.petalEdge, lw: 1.1 });
      ctx.fillStyle = "#7FAE78"; ctx.beginPath(); ctx.ellipse(0, bud * 0.5, bud * 0.7, bud * 0.35, 0, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}
