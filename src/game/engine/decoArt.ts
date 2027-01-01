import { FLOWER_MAP, type FlowerDef } from "../data/flowers";
import { TILE } from "../data/config";
import { blob, box, leaf, roughLine, shadowEllipse, sparkle, TAU, wash, type Rnd } from "./art";
import { drawPlant } from "./flowerArt";
import { mulberry32, shade } from "../utils/helpers";

const WOOD = "#C99A6B", WOOD_D = "#7b5a3f", STONE = "#D5CEBF", STONE_D = "#8a8272";

function miniFlower(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, petal: string, center: string, rnd: Rnd) {
  ctx.save(); ctx.translate(x, y);
  for (let i = 0; i < 6; i++) {
    ctx.save(); ctx.rotate((i / 6) * TAU); blob(ctx, r * 0.9, 0, r * 0.7, r * 0.42, petal, rnd, { wob: 0.05, n: 6, stroke: shade(petal, -0.35), lw: 0.9 }); ctx.restore();
  }
  ctx.fillStyle = center; ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, TAU); ctx.fill();
  ctx.restore();
}

function drawFountain(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number, crystal: boolean, rnd: Rnd) {
  const cx = x + w / 2, cy = y + h / 2 + 8;
  shadowEllipse(ctx, cx + 4, cy + 26, 58, 14, 0.22);
  blob(ctx, cx, cy, 56, 40, STONE, rnd, { wob: 0.02, n: 14, stroke: STONE_D, lw: 2 });
  blob(ctx, cx, cy - 2, 46, 32, crystal ? "#A9C7F0" : "#91B9C6", rnd, { wob: 0.02, n: 14, stroke: "#4d7a89", lw: 1.6 });
  // ripples
  ctx.save(); ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    const k = ((t * 0.5 + i / 3) % 1);
    ctx.globalAlpha = 1 - k;
    ctx.beginPath(); ctx.ellipse(cx, cy - 2, 10 + k * 32, 6 + k * 21, 0, 0, TAU); ctx.stroke();
  }
  ctx.restore();
  // pedestal
  box(ctx, cx - 7, cy - 34, 14, 30, STONE, rnd, 3, STONE_D);
  blob(ctx, cx, cy - 36, 22, 9, STONE, rnd, { wob: 0.02, n: 12, stroke: STONE_D });
  blob(ctx, cx, cy - 37, 17, 6, crystal ? "#A9C7F0" : "#A9CDD9", rnd, { wob: 0.02, n: 10, stroke: "#4d7a89", lw: 1.1 });
  if (crystal) {
    const cols = ["#E9B8C7", "#D8C6E9", "#91B9C6"];
    [[-8, 0.3], [0, 0], [8, -0.3]].forEach(([dx, rot], i) => {
      ctx.save(); ctx.translate(cx + dx, cy - 40); ctx.rotate(rot);
      ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-3, -16 - (i === 1 ? 8 : 0)); ctx.lineTo(0, -22 - (i === 1 ? 8 : 0)); ctx.lineTo(3, -16 - (i === 1 ? 8 : 0)); ctx.lineTo(4, 0); ctx.closePath();
      wash(ctx, cols[i], shade(cols[i], -0.4), 1.3); ctx.restore();
    });
    sparkle(ctx, cx - 14 + Math.sin(t * 3) * 3, cy - 62, 4 + Math.sin(t * 4), "#FFFFFF");
    sparkle(ctx, cx + 14, cy - 54 + Math.cos(t * 3) * 3, 3.5, "#FFF3B0");
  } else {
    // water arcs
    ctx.save(); ctx.strokeStyle = "rgba(190,225,238,0.95)"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + t * 0.6;
      const dx = Math.cos(a) * 20;
      ctx.beginPath(); ctx.moveTo(cx, cy - 46); ctx.quadraticCurveTo(cx + dx * 0.7, cy - 62, cx + dx, cy - 38); ctx.stroke();
    }
    ctx.fillStyle = "#cfe9f2";
    for (let i = 0; i < 5; i++) {
      const k = (t * 1.4 + i * 0.2) % 1;
      ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(cx + Math.sin(i * 2 + 1) * 24 * k, cy - 54 + k * 20, 1.8, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
}

/** Draws a decoration inside its footprint box (x,y = top-left, w,h in px). */
export function drawDeco(ctx: CanvasRenderingContext2D, id: string, x: number, y: number, w: number, h: number, t = 0, glow = 0.25) {
  const rnd = mulberry32(id.length * 977 + Math.floor(x) * 31 + Math.floor(y));
  const cx = x + w / 2, base = y + h - 8;
  ctx.save();
  switch (id) {
    case "bench": {
      shadowEllipse(ctx, cx + 3, base + 2, 54, 8, 0.2);
      [-44, 40].forEach((dx) => box(ctx, cx + dx, base - 20, 6, 24, WOOD_D, rnd, 2));
      [0, 1].forEach((i) => box(ctx, cx - 54, base - 48 + i * 13, 108, 9, WOOD, rnd, 3, WOOD_D));
      [0, 1].forEach((i) => box(ctx, cx - 56, base - 24 + i * 9, 112, 9, "#D9AE7F", rnd, 3, WOOD_D));
      box(ctx, cx - 52, base - 50, 6, 30, WOOD_D, rnd, 2); box(ctx, cx + 46, base - 50, 6, 30, WOOD_D, rnd, 2);
      break;
    }
    case "flower_pot": {
      shadowEllipse(ctx, cx + 2, base + 2, 18, 5, 0.2);
      [[-8, -44, "#E9B8C7"], [6, -48, "#F3DFAC"], [-1, -38, "#FFF9F0"]].forEach(([dx, dy, c], i) => {
        roughLine(ctx, cx + (dx as number) * 0.6, base - 22, cx + (dx as number), base + (dy as number) + 12, "#536B50", 2, rnd, 0.5);
        miniFlower(ctx, cx + (dx as number), base + (dy as number) + 10 + i, 6.5, c as string, "#F2C84B", rnd);
      });
      leaf(ctx, cx - 4, base - 20, Math.PI + 0.6, 10, 3.5); leaf(ctx, cx + 4, base - 20, -0.6, 10, 3.5);
      ctx.beginPath(); ctx.moveTo(cx - 15, base - 22); ctx.lineTo(cx + 15, base - 22); ctx.lineTo(cx + 11, base + 2); ctx.lineTo(cx - 11, base + 2); ctx.closePath();
      wash(ctx, "#D9825B", "#8a4a2f", 1.6);
      box(ctx, cx - 17, base - 27, 34, 8, "#E39A74", rnd, 3, "#8a4a2f");
      break;
    }
    case "lamp": {
      shadowEllipse(ctx, cx + 2, base + 2, 14, 4, 0.2);
      const g = ctx.createRadialGradient(cx, base - 44, 2, cx, base - 44, 34);
      g.addColorStop(0, `rgba(255,224,130,${glow + 0.2})`); g.addColorStop(1, "rgba(255,224,130,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, base - 44, 34, 0, TAU); ctx.fill();
      box(ctx, cx - 3, base - 38, 6, 40, "#5c5148", rnd, 2);
      box(ctx, cx - 9, base - 2, 18, 6, "#5c5148", rnd, 3);
      box(ctx, cx - 9, base - 58, 18, 22, "#FFE9A8", rnd, 4, "#5c5148");
      ctx.beginPath(); ctx.moveTo(cx - 12, base - 58); ctx.lineTo(cx, base - 69); ctx.lineTo(cx + 12, base - 58); ctx.closePath(); wash(ctx, "#5c5148", "#3d352f", 1.3);
      break;
    }
    case "fairy_lamp": {
      const g = ctx.createRadialGradient(cx, base - 24, 2, cx, base - 24, 38);
      g.addColorStop(0, `rgba(216,198,233,${glow + 0.35})`); g.addColorStop(1, "rgba(216,198,233,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, base - 24, 38, 0, TAU); ctx.fill();
      shadowEllipse(ctx, cx + 2, base + 2, 15, 4, 0.2);
      ctx.beginPath(); ctx.moveTo(cx - 5, base + 2); ctx.quadraticCurveTo(cx - 6, base - 14, cx - 4, base - 20); ctx.lineTo(cx + 4, base - 20); ctx.quadraticCurveTo(cx + 6, base - 14, cx + 5, base + 2); ctx.closePath(); wash(ctx, "#FFF3D6", "#b6a37e", 1.4);
      ctx.beginPath(); ctx.ellipse(cx, base - 24, 20, 15, 0, Math.PI, TAU); ctx.lineTo(cx + 20, base - 22); ctx.quadraticCurveTo(cx, base - 16, cx - 20, base - 22); ctx.closePath(); wash(ctx, "#D8A6DD", "#8e5a9a", 1.6);
      [[-9, -30, 3], [4, -35, 3.6], [11, -27, 2.6]].forEach(([dx, dy, r]) => { ctx.fillStyle = "#FFF9F0"; ctx.beginPath(); ctx.arc(cx + dx, base + dy, r, 0, TAU); ctx.fill(); });
      for (let i = 0; i < 3; i++) sparkle(ctx, cx + Math.sin(t * 1.5 + i * 2) * 20, base - 20 - ((t * 14 + i * 14) % 40), 2.6, "#FFF3B0", 0.9);
      break;
    }
    case "sign": {
      shadowEllipse(ctx, cx + 2, base + 2, 17, 4, 0.2);
      box(ctx, cx - 3, base - 30, 6, 34, WOOD_D, rnd, 2);
      box(ctx, cx - 19, base - 50, 38, 26, "#F3DFAC", rnd, 5, WOOD_D);
      ctx.beginPath(); ctx.moveTo(cx, base - 29); ctx.bezierCurveTo(cx - 14, base - 38, cx - 8, base - 47, cx, base - 40); ctx.bezierCurveTo(cx + 8, base - 47, cx + 14, base - 38, cx, base - 29);
      wash(ctx, "#E9A0B8", "#B5607F", 1.2);
      leaf(ctx, cx - 3, base + 2, Math.PI + 0.7, 9, 3); leaf(ctx, cx + 3, base + 2, -0.7, 9, 3);
      break;
    }
    case "birdhouse": {
      shadowEllipse(ctx, cx + 2, base + 2, 17, 4, 0.2);
      box(ctx, cx - 3, base - 34, 6, 38, WOOD_D, rnd, 2);
      box(ctx, cx - 16, base - 62, 32, 30, "#E9B8C7", rnd, 4, "#9C3553");
      ctx.beginPath(); ctx.moveTo(cx - 21, base - 59); ctx.lineTo(cx, base - 78); ctx.lineTo(cx + 21, base - 59); ctx.closePath(); wash(ctx, "#B78D70", "#7b5a3f", 1.6);
      ctx.fillStyle = "#4a3223"; ctx.beginPath(); ctx.arc(cx, base - 47, 5, 0, TAU); ctx.fill();
      roughLine(ctx, cx - 6, base - 36, cx + 6, base - 36, WOOD_D, 3, rnd, 0.4);
      const hop = Math.abs(Math.sin(t * 2.2)) * 2;
      blob(ctx, cx + 22, base - 82 - hop, 6, 5, "#91B9C6", rnd, { wob: 0.05, n: 7, stroke: "#4d7a89", lw: 1 });
      ctx.fillStyle = "#F2C14E"; ctx.beginPath(); ctx.moveTo(cx + 27, base - 83 - hop); ctx.lineTo(cx + 32, base - 81 - hop); ctx.lineTo(cx + 27, base - 80 - hop); ctx.fill();
      break;
    }
    case "picket_fence": {
      shadowEllipse(ctx, cx, base + 3, 28, 4, 0.16);
      [base - 20, base - 8].forEach((ry) => box(ctx, x + 4, ry, w - 8, 5, "#F2EAD8", rnd, 2, "#B9A98A"));
      [0.22, 0.5, 0.78].forEach((f) => {
        const px = x + w * f;
        ctx.beginPath(); ctx.moveTo(px - 5, base + 2); ctx.lineTo(px - 5, base - 30); ctx.lineTo(px, base - 37); ctx.lineTo(px + 5, base - 30); ctx.lineTo(px + 5, base + 2); ctx.closePath();
        wash(ctx, "#FFF9F0", "#B9A98A", 1.4);
      });
      break;
    }
    case "fountain": drawFountain(ctx, x, y, w, h, t, false, rnd); break;
    case "crystal_fountain": drawFountain(ctx, x, y, w, h, t, true, rnd); break;
    default:
      box(ctx, cx - 12, base - 24, 24, 24, "#D8C6E9", rnd, 4);
  }
  ctx.restore();
}

/* --------------------------------------------------------------------- tool + item icons (UI) */

function can(ctx: CanvasRenderingContext2D, color: string, rnd: Rnd) {
  // spout
  ctx.strokeStyle = shade(color, -0.4); ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(14, -2); ctx.quadraticCurveTo(30, -4, 36, -22); ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.moveTo(14, -2); ctx.quadraticCurveTo(30, -4, 36, -22); ctx.stroke();
  blob(ctx, 38, -25, 7, 4, shade(color, -0.1), rnd, { wob: 0.04, n: 7, stroke: shade(color, -0.4), lw: 1.3 });
  // handle
  ctx.strokeStyle = shade(color, -0.4); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-14, -6, 15, -1.3, 1.5); ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(-14, -6, 15, -1.3, 1.5); ctx.stroke();
  // body
  ctx.beginPath(); ctx.moveTo(-18, -20); ctx.lineTo(16, -20); ctx.lineTo(18, 14); ctx.quadraticCurveTo(0, 20, -20, 14); ctx.closePath();
  wash(ctx, color, shade(color, -0.45), 1.8);
  ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(-9, -6, 3, 10, 0.05, 0, TAU); ctx.fill(); ctx.restore();
  blob(ctx, -1, -21, 18, 4.5, shade(color, 0.12), rnd, { wob: 0.03, n: 10, stroke: shade(color, -0.45), lw: 1.4 });
}

/** Icons for tools/consumables/collectibles, drawn in a ~100x100 box centred on 0,0. */
export function drawItemIcon(ctx: CanvasRenderingContext2D, id: string, t = 0) {
  const rnd = mulberry32(id.length * 31 + id.charCodeAt(0));
  switch (id) {
    case "silver_can": case "golden_can": case "watering_can":
      can(ctx, id === "golden_can" ? "#F2C14E" : id === "silver_can" ? "#C5CDD3" : "#8DB884", rnd);
      if (id === "golden_can") { sparkle(ctx, -20, -34, 4, "#FFF3B0"); sparkle(ctx, 30, 6, 3, "#FFF3B0"); }
      break;
    case "gloves": {
      [[-14, "#E9A0B8"], [14, "#D8C6E9"]].forEach(([dx, c], i) => {
        ctx.save(); ctx.translate(dx as number, 4); ctx.rotate(i ? 0.18 : -0.18);
        blob(ctx, 0, 8, 15, 17, c as string, rnd, { wob: 0.04, n: 9, stroke: shade(c as string, -0.4), lw: 1.7 });
        for (let f = 0; f < 4; f++) blob(ctx, -11 + f * 7.3, -14 - (f === 1 || f === 2 ? 4 : 0), 4.2, 10, c as string, rnd, { wob: 0.04, n: 7, stroke: shade(c as string, -0.4), lw: 1.4 });
        blob(ctx, i ? -16 : 16, 4, 4.5, 9, c as string, rnd, { wob: 0.04, n: 7, stroke: shade(c as string, -0.4), lw: 1.4 });
        box(ctx, -14, 22, 28, 9, "#FFF9F0", rnd, 4);
        ctx.restore();
      });
      break;
    }
    case "net": {
      roughLine(ctx, -30, 34, 12, -12, "#7b5a3f", 5, rnd, 0.5);
      roughLine(ctx, -30, 34, 12, -12, "#C99A6B", 2.4, rnd, 0.5);
      ctx.save(); ctx.translate(20, -24); ctx.rotate(-0.6);
      ctx.beginPath(); ctx.ellipse(0, 0, 19, 24, 0, 0, TAU); ctx.fillStyle = "rgba(255,249,240,0.6)"; ctx.fill();
      ctx.strokeStyle = "rgba(83,107,80,0.55)"; ctx.lineWidth = 1;
      for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 5, -22 + Math.abs(i) * 2); ctx.lineTo(i * 5, 22 - Math.abs(i) * 2); ctx.stroke(); }
      for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(-18 + Math.abs(i) * 2, i * 6.5); ctx.lineTo(18 - Math.abs(i) * 2, i * 6.5); ctx.stroke(); }
      ctx.strokeStyle = "#536B50"; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.ellipse(0, 0, 19, 24, 0, 0, TAU); ctx.stroke();
      ctx.restore();
      break;
    }
    case "mystery_seed": {
      ctx.save(); ctx.rotate(-0.08);
      box(ctx, -26, -38, 52, 76, "#FFF3D6", rnd, 5, "#8a6347");
      box(ctx, -26, -38, 52, 14, "#D8C6E9", rnd, 5, "#7C5FA8");
      ctx.fillStyle = "#7C5FA8"; ctx.font = "800 44px Fraunces, Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("?", 0, 4);
      sparkle(ctx, 20, -12, 4 + Math.sin(t * 3), "#F2C14E"); sparkle(ctx, -18, 20, 3, "#E9B8C7");
      ctx.restore();
      break;
    }
    case "growth_tonic": {
      ctx.beginPath(); ctx.moveTo(-8, -34); ctx.lineTo(-8, -18); ctx.quadraticCurveTo(-26, -6, -24, 18); ctx.quadraticCurveTo(-22, 36, 0, 36); ctx.quadraticCurveTo(22, 36, 24, 18); ctx.quadraticCurveTo(26, -6, 8, -18); ctx.lineTo(8, -34); ctx.closePath();
      wash(ctx, "rgba(255,255,255,0.65)", "#5d7a58", 1.8);
      ctx.beginPath(); ctx.moveTo(-21, 6); ctx.quadraticCurveTo(0, 0, 21, 6); ctx.quadraticCurveTo(25, 34, 0, 34); ctx.quadraticCurveTo(-25, 34, -21, 6); wash(ctx, "#8DB884", null);
      box(ctx, -9, -42, 18, 10, "#B78D70", rnd, 3, "#7b5a3f");
      leaf(ctx, 0, 22, -2.2, 14, 4.5, "#B9D5B1"); leaf(ctx, 0, 22, -0.9, 14, 4.5, "#B9D5B1");
      sparkle(ctx, 14, 4, 3, "#FFF9F0");
      break;
    }
    case "rain_charm": {
      ctx.strokeStyle = "#8a6347"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-18, -40); ctx.quadraticCurveTo(0, -52, 18, -40); ctx.stroke();
      roughLine(ctx, 0, -46, 0, -26, "#8a6347", 2, rnd, 0.3);
      [[-14, -8, 15], [2, -14, 19], [16, -6, 14], [0, -2, 20]].forEach(([dx, dy, r]) => blob(ctx, dx, dy, r, r * 0.75, "#D8C6E9", rnd, { wob: 0.05, n: 9, stroke: "#7C5FA8", lw: 1.7 }));
      [[-14, 14], [0, 18], [14, 14]].forEach(([dx, dy], i) => {
        const k = (t * 1.2 + i * 0.33) % 1;
        ctx.fillStyle = "#91B9C6"; ctx.strokeStyle = "#4d7a89"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(dx, dy + k * 6 + 6, 3, 5, 0, 0, TAU); ctx.fill(); ctx.stroke();
      });
      break;
    }
    case "rainbow_scale": {
      ["#E9B8C7", "#F3DFAC", "#B9D5B1", "#91B9C6", "#D8C6E9"].forEach((c, i) => {
        ctx.beginPath(); ctx.moveTo(0, 28); ctx.arc(0, 28, 50 - i * 9, Math.PI * 1.15, Math.PI * 1.85); ctx.closePath(); wash(ctx, c, shade(c, -0.4), 1.4);
      });
      sparkle(ctx, 22, -16, 4, "#fff"); sparkle(ctx, -24, -6, 3, "#fff");
      break;
    }
    case "dew_pearl": {
      const g = ctx.createRadialGradient(-8, -8, 2, 0, 0, 28);
      g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.5, "#DDEBF2"); g.addColorStop(1, "#91B9C6");
      ctx.fillStyle = g; ctx.strokeStyle = "#4d7a89"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.beginPath(); ctx.ellipse(-9, -10, 6, 4, -0.7, 0, TAU); ctx.fill();
      sparkle(ctx, 26, -22, 4 + Math.sin(t * 3), "#fff");
      break;
    }
    case "golden_feather": {
      ctx.save(); ctx.rotate(-0.7);
      ctx.beginPath(); ctx.moveTo(0, 44); ctx.quadraticCurveTo(-26, 4, -4, -44); ctx.quadraticCurveTo(28, 0, 0, 44); ctx.closePath();
      wash(ctx, "#F2C14E", "#8a6a1a", 1.8);
      ctx.strokeStyle = "#8a6a1a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 50); ctx.quadraticCurveTo(-2, 0, -3, -40); ctx.stroke();
      ctx.strokeStyle = "rgba(138,106,26,0.5)"; ctx.lineWidth = 1;
      for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(-1, i * 10); ctx.lineTo(10 - Math.abs(i), i * 10 - 8); ctx.moveTo(-1, i * 10); ctx.lineTo(-12 + Math.abs(i), i * 10 - 8); ctx.stroke(); }
      ctx.restore();
      sparkle(ctx, 24, -26, 4, "#FFF3B0");
      break;
    }
    default:
      blob(ctx, 0, 0, 22, 22, "#D8C6E9", rnd);
  }
}

export function drawSeedPacket(ctx: CanvasRenderingContext2D, def: FlowerDef, t = 0) {
  const rnd = mulberry32(def.id.length * 17);
  ctx.save(); ctx.rotate(-0.06);
  box(ctx, -28, -42, 56, 84, "#FFF3D6", rnd, 5, "#8a6347");
  box(ctx, -28, -42, 56, 11, def.petalEdge, rnd, 5, shade(def.petalEdge, -0.35));
  ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 1.4; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(-24, -37); ctx.lineTo(24, -37); ctx.stroke(); ctx.setLineDash([]);
  blob(ctx, 0, -6, 22, 22, shade(def.petal, 0.45), rnd, { wob: 0.05, n: 10, stroke: null, alpha: 0.55 });
  drawPlant(ctx, def, 1, 0, 16, t, { mound: false, scale: 0.78, sway: 0 });
  box(ctx, -24, 24, 48, 14, def.petal, rnd, 4, def.petalEdge);
  ctx.fillStyle = "#3f4f3c"; ctx.font = "800 8.5px Nunito, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("SEEDS", 0, 31.5);
  ctx.restore();
}

export const FOOTPRINT_PX = TILE;
export { FLOWER_MAP };
