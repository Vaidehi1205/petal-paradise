import { create } from "zustand";

export type Screen = "menu" | "garden";
export type ModalId =
  | "shop" | "inventory" | "journal" | "quests" | "map" | "settings"
  | "breeding" | "pets" | "greenhouse" | "wardrobe" | "cottage"
  | "explore" | "photo" | "pond" | "workshop" | "story"
  | null;
export type ToolId = "plant" | "water" | "harvest" | "decorate";

export interface Toast { id: number; text: string; kind: "info" | "success" | "warn" | "achievement"; sub?: string }
export interface LevelUpInfo { level: number; coins: number; petals: number; unlocks: string[] }
export interface ConfirmInfo { title: string; message: string; confirmLabel: string; onConfirm: () => void }

interface UIState {
  screen: Screen;
  modal: ModalId;
  tool: ToolId;
  selectedSeed: string | null;
  selectedDeco: string | null;
  decoMode: "place" | "remove";
  hover: { col: number; row: number } | null;
  toasts: Toast[];
  levelUps: LevelUpInfo[];
  confirm: ConfirmInfo | null;
  tutorialStep: number; // -1 = hidden
  highlight: string | null;
  hasSave: boolean;
  hideHud: boolean;
  gardenCaptureFn: ((opts?: { zoom?: number; panX?: number; panY?: number }) => string | null) | null;

  setScreen: (s: Screen) => void;
  openModal: (m: ModalId) => void;
  closeModal: () => void;
  setTool: (t: ToolId) => void;
  selectSeed: (id: string | null) => void;
  selectDeco: (id: string | null) => void;
  setDecoMode: (m: "place" | "remove") => void;
  setHover: (h: { col: number; row: number } | null) => void;
  toast: (text: string, kind?: Toast["kind"], sub?: string) => void;
  pushLevelUp: (l: LevelUpInfo) => void;
  popLevelUp: () => void;
  askConfirm: (c: ConfirmInfo | null) => void;
  setTutorial: (step: number, highlight?: string | null) => void;
  setHasSave: (b: boolean) => void;
  setHideHud: (b: boolean) => void;
  setGardenCaptureFn: (fn: UIState["gardenCaptureFn"]) => void;
}

let toastId = 1;

export const useUIStore = create<UIState>((set, get) => ({
  screen: "menu",
  modal: null,
  tool: "plant",
  selectedSeed: null,
  selectedDeco: null,
  decoMode: "place",
  hover: null,
  toasts: [],
  levelUps: [],
  confirm: null,
  tutorialStep: -1,
  highlight: null,
  hasSave: false,
  hideHud: false,
  gardenCaptureFn: null,

  setScreen: (screen) => set({ screen, modal: null, hideHud: false }),
  openModal: (modal) => set({ modal }),
  closeModal: () => set({ modal: null }),
  setTool: (tool) => set({ tool }),
  selectSeed: (selectedSeed) => set({ selectedSeed }),
  selectDeco: (selectedDeco) => set({ selectedDeco }),
  setDecoMode: (decoMode) => set({ decoMode }),
  setHover: (h) => {
    const cur = get().hover;
    if (cur?.col === h?.col && cur?.row === h?.row) return;
    if (!cur && !h) return;
    set({ hover: h });
  },
  toast: (text, kind = "info", sub) => {
    if (get().toasts.some((t) => t.text === text)) return;
    const id = toastId++;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, text, kind, sub }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), kind === "achievement" ? 4500 : 2800);
  },
  pushLevelUp: (l) => set((s) => ({ levelUps: [...s.levelUps, l] })),
  popLevelUp: () => set((s) => ({ levelUps: s.levelUps.slice(1) })),
  askConfirm: (confirm) => set({ confirm }),
  setTutorial: (tutorialStep, highlight = null) => set({ tutorialStep, highlight }),
  setHasSave: (hasSave) => set({ hasSave }),
  setHideHud: (hideHud) => set({ hideHud }),
  setGardenCaptureFn: (gardenCaptureFn) => set({ gardenCaptureFn }),
}));
