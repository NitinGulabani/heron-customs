import { ComponentProps, lazy, Suspense } from "react";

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

const SelectLazy = lazy(() =>
  import("./select").then((module) => ({ default: module.Select })),
);
export * from "./select/type";

const CalendarLazy = lazy(() =>
  import("./calendar").then((module) => ({ default: module.Calendar })),
);

const Select = (props: ComponentProps<typeof SelectLazy>) => (
  <Suspense fallback={null}>
    <SelectLazy {...props} />
  </Suspense>
);

const Calendar = (props: ComponentProps<typeof CalendarLazy>) => (
  <Suspense fallback={null}>
    <CalendarLazy {...props} />
  </Suspense>
);

export { Select, Calendar };
