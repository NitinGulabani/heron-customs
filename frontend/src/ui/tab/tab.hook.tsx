import { useState } from "react";

const useTab = (defaultValue = "") => {
	const [tab, setTab] = useState(defaultValue);
	return {
		tab,
		setTab,
	};
};

export { useTab };
