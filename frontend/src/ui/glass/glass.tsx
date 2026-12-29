const Glass: React.FC<React.PropsWithChildren<{ className?: string }>> = ({
	children,
	className = "",
}) => (
	<div className={`relative ${className}`}>
		<div className="absolute inset-0 bg-background/80 backdrop-blur-2xl" />
		<div className="relative z-10">{children}</div>
	</div>
);

export default Glass;
