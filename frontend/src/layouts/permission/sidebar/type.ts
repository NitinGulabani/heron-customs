import { AssignType } from "../type";

type AssignSidebarProps = {
  type: AssignType;
  selectedId: number | null;
  onTypeChange: (type: AssignType) => void;
  onSelect: (id: number) => void;
};

export type { AssignSidebarProps };
