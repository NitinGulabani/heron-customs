import { create } from "zustand";

import { ViewerType } from "@/types/live";

type LiveStore = {
  /** The declaration on this page. */
  viewing: number | null;
  viewers: ViewerType[];
  setViewing: (viewing: number | null) => void;
  setViewers: (viewers: ViewerType[]) => void;
};

const useLive = create<LiveStore>((set) => ({
  viewing: null,
  viewers: [],
  setViewing: (viewing) => set({ viewing, viewers: [] }),
  setViewers: (viewers) => set({ viewers }),
}));

export { useLive };
