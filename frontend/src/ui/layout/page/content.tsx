import { ReactNode } from "react";

const Content = ({
	children,
	className = "",
}: {
	children: ReactNode;
	className?: string;
}) => {
	return (
		<>
			<main className={`flex flex-column w-full h-fit ${className}`}>
				{children}
			</main>
		</>
	);
};

export default Content;
