import { PageLayoutProps } from "./type";
import Header from "./header";
import Content from "./content";
import Footer from "./footer";
import { Overview } from "./overview";

const PageLayout = ({ children }: PageLayoutProps) => {
	return (
		<div className="min-h-full flex flex-col p-3 gap-3 md:p-5 relative">
			{children}
		</div>
	);
};

PageLayout.Header = Header;

PageLayout.Content = Content;

PageLayout.Footer = Footer;

PageLayout.Overview = Overview;

export default PageLayout;
