import { FLOWER_MAP } from "../data/flowers";
import { DECO_MAP } from "../data/items";
import { TILE } from "../data/config";
import { drawDeco, drawItemIcon, drawSeedPacket } from "./decoArt";
import { drawPlant } from "./flowerArt";

export type ArtKind = "flower" | "seed" | "deco" | "item";

const cache = new Map<string, string>();

/** Renders an illustration once to a data-URL (cached) so UI can use plain <img> tags. */
export function artURL(kind: ArtKind, id: string, size: number): string {
  const key = `${kind}:${id}:${size}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const dpr = 2;
  const c = document.createElement("canvas");
  c.width = c.height = Math.round(size * dpr);
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return "";
  ctx.scale(dpr, dpr);
  try {
    if (kind === "flower") {
      const def = FLOWER_MAP[id];
      ctx.translate(size / 2, size * 0.9);
      if (def) drawPlant(ctx, def, 1, 0, 0, 0, { mound: false, scale: size / 80, sway: 0 });
    } else if (kind === "seed") {
      const def = FLOWER_MAP[id];
      ctx.translate(size / 2, size / 2);
      ctx.scale(size / 100, size / 100);
      if (def) drawSeedPacket(ctx, def, 0);
    } else if (kind === "deco") {
      const def = DECO_MAP[id];
      if (def) {
        const W = def.w * TILE, H = def.h * TILE;
        const s = (size * 0.8) / Math.max(W, H);
        ctx.translate(size / 2, size * 0.58);
        ctx.scale(s, s);
        drawDeco(ctx, id, -W / 2, -H / 2, W, H, 0.4, 0.3);
      }
    } else {
      ctx.translate(size / 2, size / 2);
      ctx.scale(size / 110, size / 110);
      drawItemIcon(ctx, id, 0.3);
    }
  } catch (e) {
    console.warn("art failed", kind, id, e);
  }
  const url = c.toDataURL("image/png");
  cache.set(key, url);
  return url;
}
