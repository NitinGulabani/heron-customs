import { create } from "zustand";
import { CardActionsStore } from "./type";

export const useCardActionsStore = create<CardActionsStore>((set) => ({
	activeId: null,
	setActiveId: (id) => set({ activeId: id }),
}));
