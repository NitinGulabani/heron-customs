import { FormAction } from "@/enums/module";

import { JobRoleType } from "@/types/role-permission";

import { createSchema } from "@/schema/job-role";

import z from "zod";

type JobRoleFormType = z.infer<typeof createSchema>;

type JobRoleFormProps = {
  action: FormAction;

  close: () => void;

  data?: JobRoleType | null;
};

type JobRoleFormModalProps = {
  open: boolean;

  close: () => void;

  data?: JobRoleType | null;

  action: FormAction;
};

export type { JobRoleFormType, JobRoleFormProps, JobRoleFormModalProps };
