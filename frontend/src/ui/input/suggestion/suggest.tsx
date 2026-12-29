import { variantMap } from "./constant";

import { SuggestProps } from "./type";

const Suggest: React.FC<SuggestProps> = ({
  message,
  variant = "normal",
  className = "",
}) => {
  if (!message) {
    return null;
  }

  const classes = ["input-suggest", variantMap[variant], className]
    .filter(Boolean)
    .join(" ");

  return <div className={classes}>{message}</div>;
};

export default Suggest;
