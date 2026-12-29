import { create } from "zustand";
import { ItemActionStore } from "./type";

export const useItemActionStore = create<ItemActionStore>((set) => ({
	activeId: null,
	setActiveId: (id) => set({ activeId: id }),
}));
