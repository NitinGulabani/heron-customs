import { createContext, useContext } from "react";
import { TabContextType } from "./type";

const TabContext = createContext<TabContextType | null>(null);

function useTab() {
	const ctx = useContext(TabContext);
	if (!ctx) throw new Error("Tab components must be inside <Tab>");
	return ctx;
}

export { TabContext, useTab };
