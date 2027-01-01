import { useEffect } from "react";
import { AnimatePresence, MotionConfig } from "motion/react";
import { useUIStore } from "./store/uiStore";
import { useGameStore } from "./store/gameStore";
import { bootGame } from "./services/gameFlow";
import { useAutosave } from "./hooks/useAutosave";
import { ConfirmDialog, LevelUpOverlay, Toasts } from "./components/common/Overlays";
import MainMenu from "./pages/MainMenu";
import GardenPage from "./pages/GardenPage";
import ShopPage from "./pages/ShopPage";
import InventoryPage from "./pages/InventoryPage";
import JournalPage from "./pages/JournalPage";
import QuestPage from "./pages/QuestPage";
import MapPage from "./pages/MapPage";
import SettingsPage from "./pages/SettingsPage";
import BreedingPage from "./pages/BreedingPage";
import PetsPage from "./pages/PetsPage";
import GreenhousePage from "./pages/GreenhousePage";
import WardrobePage from "./pages/WardrobePage";
import CottagePage from "./pages/CottagePage";
import ExplorePage from "./pages/ExplorePage";
import PhotoPage from "./pages/PhotoPage";
import PondPage from "./pages/PondPage";
import WorkshopPage from "./pages/WorkshopPage";
import StoryPage from "./pages/StoryPage";

bootGame();

export default function App() {
  const screen = useUIStore((s) => s.screen);
  const modal = useUIStore((s) => s.modal);
  const reduced = useGameStore((s) => s.settings.reducedMotion);
  useAutosave();

  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", reduced);
  }, [reduced]);

  return (
    <MotionConfig reducedMotion={reduced ? "always" : "user"}>
      {screen === "menu" ? <MainMenu /> : <GardenPage />}
      <AnimatePresence mode="wait">
        {modal === "shop" && <ShopPage key="shop" />}
        {modal === "inventory" && <InventoryPage key="inv" />}
        {modal === "journal" && <JournalPage key="journal" />}
        {modal === "quests" && <QuestPage key="quests" />}
        {modal === "map" && <MapPage key="map" />}
        {modal === "settings" && <SettingsPage key="settings" />}
        {modal === "breeding" && <BreedingPage key="breeding" />}
        {modal === "pets" && <PetsPage key="pets" />}
        {modal === "greenhouse" && <GreenhousePage key="greenhouse" />}
        {modal === "wardrobe" && <WardrobePage key="wardrobe" />}
        {modal === "cottage" && <CottagePage key="cottage" />}
        {modal === "explore" && <ExplorePage key="explore" />}
        {modal === "photo" && <PhotoPage key="photo" />}
        {modal === "pond" && <PondPage key="pond" />}
        {modal === "workshop" && <WorkshopPage key="workshop" />}
        {modal === "story" && <StoryPage key="story" />}
      </AnimatePresence>
      <Toasts />
      <LevelUpOverlay />
      <ConfirmDialog />
    </MotionConfig>
  );
}
