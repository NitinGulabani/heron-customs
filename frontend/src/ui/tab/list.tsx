/* ===================== LIST ===================== */

import { ListProps } from "./type";

const List = ({ children, className }: ListProps) => {
  return <div className={`flex gap-2 border-b border-gray-400 pb-2 ${className}`}>{children}</div>;
};

export { List };
