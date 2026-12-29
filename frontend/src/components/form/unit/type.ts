import { FormAction } from "@/enums/module";
import { UnitType } from "@/types/unit";
import { createSchema } from "@/schema/unit";

import z from "zod";

type UnitFormType = z.infer<typeof createSchema>;

type UnitFormProps = {
  action: FormAction;
  close: () => void;
  data?: UnitType | null;
};

type UnitFormModalProps = {
  open: boolean;
  close: () => void;
  data?: UnitType | null;
  action: FormAction;
};

export type { UnitFormType, UnitFormProps, UnitFormModalProps };
