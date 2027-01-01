import { useEffect } from "react";
import { saveGame } from "../services/saving";

/** Periodic autosave plus saves when the tab is hidden or closed. */
export function useAutosave() {
  useEffect(() => {
    const id = setInterval(() => saveGame(), 15_000);
    const onHide = () => { if (document.visibilityState === "hidden") saveGame(); };
    const onUnload = () => { saveGame(); };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("beforeunload", onUnload);
    window.addEventListener("pagehide", onUnload);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("beforeunload", onUnload);
      window.removeEventListener("pagehide", onUnload);
    };
  }, []);
}
