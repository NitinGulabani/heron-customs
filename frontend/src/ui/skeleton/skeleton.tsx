"use client";

import { useTheme } from "../theme";

const Skeleton = ({ className = "" }: { className?: string }) => {
	const { skeleton } = useTheme();

	return <div className={`${skeleton.className} ${className}`} />;
};

export default Skeleton;
