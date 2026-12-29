"use client";
import { useEffect, useState } from "react";
import { breakpoints } from "./breakpoint";
import { Responsive } from "./type";

const useResponsiveSidebar = () => {
	const [isMobile, setIsMobile] = useState(false);
	const [sidebar, setSidebar] = useState(true);

	useEffect(() => {
		const mediaQuery = window.matchMedia("(max-width:767px)");

		const update = (matches: boolean) => {
			setIsMobile(matches);
			setSidebar(!matches);
		};

		update(mediaQuery.matches);
		const listener = (e: MediaQueryListEvent) => update(e.matches);

		mediaQuery.addEventListener("change", listener);
		return () => mediaQuery.removeEventListener("change", listener);
	}, []);

	return { isMobile, sidebar, setSidebar };
};

const useResponsive = () => {
	const keys = Object.keys(breakpoints) as (keyof typeof breakpoints)[];

	const getRanges = (width: number): Responsive => {
		const result: any = { width };

		keys.forEach((key, index) => {
			const min = breakpoints[key];
			const next = breakpoints[keys[index + 1]];
			const max = next ? next - 1 : Infinity;

			result[key] = {
				min,
				max,
				active: width >= min && width <= max,
			};
		});

		result.isMobile = width < breakpoints.sm; // <640
		result.isTablet = width >= breakpoints.sm && width < breakpoints.lg; // 640–1023
		result.isNotePad = width >= breakpoints.lg && width < breakpoints.xl; // 1024–1279
		result.isLaptop = width >= breakpoints.xl && width < breakpoints.xxl; // 1280–1535
		result.isDesktop = width >= breakpoints.xxl; // ≥1536

		return result;
	};

	const [state, setState] = useState<Responsive>(() =>
		typeof window !== "undefined"
			? getRanges(window.innerWidth)
			: getRanges(0),
	);

	useEffect(() => {
		const handleResize = () => {
			setState(getRanges(window.innerWidth));
		};

		handleResize();

		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, []);

	return state;
};

export { useResponsive, useResponsiveSidebar };
