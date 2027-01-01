import { useEffect } from "react";
import { GardenCanvas } from "../components/garden/GardenCanvas";
import { Tutorial } from "../components/garden/Tutorial";
import { BottomBar } from "../components/layout/BottomBar";
import { TopHUD } from "../components/layout/TopHUD";
import { LeftToolbar, RightNav } from "../components/layout/Toolbars";
import { useGameLoop } from "../hooks/useGameLoop";
import { useUIStore } from "../store/uiStore";
import { selectTool } from "../game/engine/interaction";
import { AvatarPreview } from "../components/common/AvatarPreview";
import { useFeatureStore } from "../store/featureStore";

export default function GardenPage() {
  useGameLoop();
  const hideHud = useUIStore((s) => s.hideHud);
  const avatar = useFeatureStore((s) => s.avatar);

  // keyboard shortcuts: 1-4 select tools
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const ui = useUIStore.getState();
      if (ui.modal || ui.confirm || (e.target as HTMLElement)?.tagName === "INPUT") return;
      const map: Record<string, "plant" | "water" | "harvest" | "decorate"> = { "1": "plant", "2": "water", "3": "harvest", "4": "decorate" };
      if (map[e.key]) selectTool(map[e.key]);
      else if (e.key === "Escape") { ui.selectDeco(null); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex h-dvh w-full flex-col">
      {!hideHud && <TopHUD />}
      <div className="relative flex min-h-0 flex-1 flex-col sm:flex-row">
        {!hideHud && <RightNav />}
        {!hideHud && <LeftToolbar />}
        <div className="relative flex min-h-0 min-w-0 flex-1">
          <GardenCanvas />
          {!hideHud && (
            <div className="pointer-events-none absolute bottom-2 left-2 z-10 hidden sm:block" aria-label="Your gardener">
              <div className="h-[104px] w-[76px] overflow-hidden rounded-full border-2 border-forest/60 bg-cream/80 shadow-md">
                <div className="origin-top scale-[0.58]">
                  <AvatarPreview avatar={avatar} size={120} />
                </div>
              </div>
            </div>
          )}
        </div>
        {!hideHud && <Tutorial />}
      </div>
      {!hideHud && <BottomBar />}
    </div>
  );
}
