import dynamic from "next/dynamic";

export { Input, TextLength } from "./base";
export { PhoneInput } from "../phone-input";
export { OTP } from "./otp";
export { InputError } from "./error";
export { AddressInput } from "./address";
export { Textarea } from "./textarea";
export { Switch } from "./switch";
export { Checkbox } from "./checkbox";
export { Radio } from "./radio";
export { ColorPicker } from "./color";

export const Select = dynamic(() =>
  import("./select").then((module) => module.Select),
);
export * from "./select/type";
export const Calendar = dynamic(() =>
  import("./calendar").then((module) => module.Calendar),
);
