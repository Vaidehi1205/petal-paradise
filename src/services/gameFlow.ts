import { resetWorld } from "../game/engine/world";
import { tickWeather } from "../game/systems/weather";
import { useGameStore } from "../store/gameStore";
import { useGardenStore } from "../store/gardenStore";
import { useFeatureStore } from "../store/featureStore";
import { useUIStore } from "../store/uiStore";
import { initAudio, playSfx, startMusic } from "./audio";
import { autoSelectSeed } from "./planting";
import { ensureDailyQuests } from "./quests";
import { applySave, enableSaving, initPersistence, loadSave, loadSettings, saveGame } from "./saving";
import { particles, floats } from "../game/engine/fx";

export function bootGame() {
  loadSettings();
  initAudio();
  initPersistence();
  useUIStore.getState().setHasSave(!!loadSave());
}

function enterGarden() {
  particles.length = 0; floats.length = 0;
  resetWorld();
  const ui = useUIStore.getState();
  ui.selectDeco(null);
  ui.selectSeed(null);
  ui.setTool("plant");
  autoSelectSeed();
  ensureDailyQuests();
  tickWeather(Date.now(), false);
  ui.setScreen("garden");
  const done = useGameStore.getState().progress.tutorialDone;
  ui.setTutorial(done ? -1 : 0, null);
  startMusic();
}

export function continueGame(): boolean {
  const data = loadSave();
  if (!data) { useUIStore.getState().toast("No saved garden found.", "warn"); useUIStore.getState().setHasSave(false); return false; }
  applySave(data);
  enableSaving();
  enterGarden();
  saveGame();
  playSfx("click");
  return true;
}

export function startNewGame() {
  useGameStore.getState().reset();
  useGardenStore.getState().reset();
  useFeatureStore.getState().resetFeatures();
  enableSaving();
  enterGarden();
  saveGame();
  playSfx("click");
}

export function requestNewGame() {
  const ui = useUIStore.getState();
  if (!ui.hasSave) { startNewGame(); return; }
  ui.askConfirm({
    title: "Start a brand new garden?",
    message: "Your current garden, coins, flowers and progress will be erased. This cannot be undone.",
    confirmLabel: "Erase & start over",
    onConfirm: startNewGame,
  });
}

export function requestReset() {
  useUIStore.getState().askConfirm({
    title: "Reset all progress?",
    message: "Everything you've grown will be removed and you'll begin again with a fresh, abandoned garden.",
    confirmLabel: "Reset progress",
    onConfirm: startNewGame,
  });
}

export function returnToMenu() {
  saveGame();
  useUIStore.getState().setScreen("menu");
}
