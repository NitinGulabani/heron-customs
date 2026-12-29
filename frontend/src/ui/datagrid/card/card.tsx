import { CardHeader } from "./card-header";
import { CardContent } from "./card-content";
import { CardFooter } from "./card-footer";

const Card = ({
	row,

	header,
	content,
	footer,

	className = "",
}: any) => {
	return (
		<div className={`rounded-xl border p-4 space-y-3 ${className}`}>
			{header && <CardHeader {...header} row={row} />}
			{content && <CardContent {...content} />}
			{footer && <CardFooter {...footer} row={row} />}
		</div>
	);
};

export default Card;
