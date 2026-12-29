import { AmountValue, OperatorOption } from "./type";

const defaultAmount: AmountValue = {
  operator: "gt",
  price: 0,
};

const operators: OperatorOption[] = [
  { label: "=", value: "equal" },
  { label: ">", value: "gt" },
  { label: ">=", value: "gte" },
  { label: "<", value: "lt" },
  { label: "<=", value: "lte" },
];

export { defaultAmount, operators };
