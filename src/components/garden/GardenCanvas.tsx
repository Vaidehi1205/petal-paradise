import { useEffect, useRef } from "react";
import { GRID_COLS, GRID_ROWS, TILE } from "../../game/data/config";
import { GardenRenderer } from "../../game/engine/renderer";
import { handleTileAction, handleWorldClick } from "../../game/engine/interaction";
import { hitButterfly } from "../../game/engine/world";
import { useUIStore } from "../../store/uiStore";

export function GardenCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<GardenRenderer | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current!, canvas = canvasRef.current!;
    const r = new GardenRenderer(canvas);
    rendererRef.current = r;
    const fit = () => { const b = wrap.getBoundingClientRect(); r.resize(Math.max(50, b.width), Math.max(50, b.height)); };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    r.start();
    useUIStore.getState().setGardenCaptureFn(({ zoom = 1, panX = 0, panY = 0 } = {}) => {
      const source = canvas;
      const cropWidth = source.width / zoom;
      const cropHeight = source.height / zoom;
      const sourceX = Math.max(0, Math.min(source.width - cropWidth, (source.width - cropWidth) / 2 - panX));
      const sourceY = Math.max(0, Math.min(source.height - cropHeight, (source.height - cropHeight) / 2 - panY));
      const output = document.createElement("canvas");
      output.width = Math.max(1, Math.round(source.width));
      output.height = Math.max(1, Math.round(source.height));
      const context = output.getContext("2d");
      if (!context) return null;
      context.drawImage(source, sourceX, sourceY, cropWidth, cropHeight, 0, 0, output.width, output.height);
      return output.toDataURL("image/png");
    });
    return () => {
      ro.disconnect();
      r.stop();
      useUIStore.getState().setGardenCaptureFn(null);
      useUIStore.getState().setHover(null);
    };
  }, []);

  const tileFromEvent = (e: React.PointerEvent | React.MouseEvent) => {
    const r = rendererRef.current!;
    const w = r.toWorld(e.clientX, e.clientY);
    const col = Math.floor(w.x / TILE), row = Math.floor(w.y / TILE);
    const inside = col >= 0 && row >= 0 && col < GRID_COLS && row < GRID_ROWS;
    return { w, col, row, inside };
  };

  const onMove = (e: React.PointerEvent) => {
    const { w, col, row, inside } = tileFromEvent(e);
    useUIStore.getState().setHover(inside ? { col, row } : null);
    if (canvasRef.current) canvasRef.current.style.cursor = hitButterfly(w.x, w.y) ? "pointer" : inside ? "pointer" : "default";
  };

  const onKey = (e: React.KeyboardEvent) => {
    const ui = useUIStore.getState();
    const cur = ui.hover ?? { col: 3, row: 3 };
    const move = (dc: number, dr: number) => {
      e.preventDefault();
      const base = ui.hover ? cur : { col: 3, row: 3 };
      ui.setHover({ col: Math.min(GRID_COLS - 1, Math.max(0, base.col + (ui.hover ? dc : 0))), row: Math.min(GRID_ROWS - 1, Math.max(0, base.row + (ui.hover ? dr : 0))) });
    };
    switch (e.key) {
      case "ArrowLeft": case "a": move(-1, 0); break;
      case "ArrowRight": case "d": move(1, 0); break;
      case "ArrowUp": case "w": move(0, -1); break;
      case "ArrowDown": case "s": move(0, 1); break;
      case "Enter": case " ":
        e.preventDefault();
        if (ui.hover) handleTileAction(ui.hover.col, ui.hover.row); else ui.setHover(cur);
        break;
    }
  };

  return (
    <div ref={wrapRef} className="relative order-2 min-h-0 min-w-0 flex-1 overflow-hidden">
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="application"
        aria-label="Your garden. Use arrow keys to move the cursor and Enter to use the selected tool."
        className="absolute inset-0 touch-manipulation outline-none"
        onPointerMove={onMove}
        onPointerDown={(e) => { if (e.pointerType !== "mouse") onMove(e); }}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") useUIStore.getState().setHover(null); }}
        onClick={(e) => { const { w } = tileFromEvent(e); handleWorldClick(w.x, w.y); }}
        onKeyDown={onKey}
      />
    </div>
  );
}
