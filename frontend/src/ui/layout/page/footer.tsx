import { ReactNode } from "react";

const Footer = ({ children }: { children: ReactNode }) => {
	return (
		<footer className="flex items-center justify-between">
			{children}
		</footer>
	);
};

export default Footer;
