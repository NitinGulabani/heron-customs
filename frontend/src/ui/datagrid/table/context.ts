import { createContext, useContext } from "react";
import { TableContextType, TableContextValue } from "./type";

const TableContext = createContext<TableContextType | null>(null);

function useTableContext<T extends { id: string | number }>() {
	const context = useContext(TableContext);

	if (!context) {
		throw new Error("useTableContext must be used inside Table");
	}

	return context as TableContextValue<T>;
}
export { TableContext, useTableContext };
