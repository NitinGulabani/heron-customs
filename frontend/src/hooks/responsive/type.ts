type Range = {
	min: number;
	max: number;
	active: boolean;
};

type Responsive = {
	width: number;
	xxs: Range;
	xs: Range;
	sm: Range;
	md: Range;
	lg: Range;
	xl: Range;
	xxl: Range;
	"4xl": Range;
	"6xl": Range;
	"8xl": Range;
	// semantic flags
	isMobile: boolean;
	isTablet: boolean;
	isNotePad: boolean;
	isLaptop: boolean;
	isDesktop: boolean;
};

export type { Range, Responsive };
