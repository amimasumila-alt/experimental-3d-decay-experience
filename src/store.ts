import { create } from "zustand";

export type Phase = "void" | "descent" | "roam" | "recognition";

interface SessionState {
  phase: Phase;
  startedAt: number;
  decay: number; // 0 -> 1 corruption of the central form
  aggression: number; // accumulated hostile interaction energy
  scrollDepth: number; // recursive descent counter
  fractures: number; // navigation breaks performed
  hasCam: boolean;
  recognized: boolean;
  locale: string;
  whisper: string;
  setPhase: (p: Phase) => void;
  begin: () => void;
  addAggression: (n: number) => void;
  addScroll: (n: number) => void;
  addFracture: () => void;
  setCam: (b: boolean) => void;
  setDecay: (n: number) => void;
  setLocale: (s: string) => void;
  setWhisper: (s: string) => void;
  recognize: () => void;
}

export const useStore = create<SessionState>((set, get) => ({
  phase: "void",
  startedAt: 0,
  decay: 0,
  aggression: 0,
  scrollDepth: 0,
  fractures: 0,
  hasCam: false,
  recognized: false,
  locale: "an unknown sector",
  whisper: "",
  setPhase: (p) => set({ phase: p }),
  begin: () => set({ phase: "descent", startedAt: Date.now() }),
  addAggression: (n) =>
    set((s) => ({ aggression: Math.min(1000, s.aggression + n) })),
  addScroll: (n) => set((s) => ({ scrollDepth: s.scrollDepth + n })),
  addFracture: () => set((s) => ({ fractures: s.fractures + 1 })),
  setCam: (b) => set({ hasCam: b }),
  setDecay: (n) => set({ decay: Math.max(0, Math.min(1, n)) }),
  setLocale: (s) => set({ locale: s }),
  setWhisper: (s) => set({ whisper: s }),
  recognize: () => {
    if (!get().recognized)
      set({ recognized: true, phase: "recognition" });
  },
}));

export const PALETTE = {
  abyss: "#050505",
  bile: "#D1FF47",
  violet: "#9D4EDD",
  blood: "#FF1A1A",
  ash: "#A9A9A9",
};
