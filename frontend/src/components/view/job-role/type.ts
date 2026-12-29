import { JobRoleType } from "@/types/role-permission/job-role";

type JobRoleDetailProps = {
  data: JobRoleType;
};

type JobRoleDetailModalProps = {
  open: boolean;
  close: () => void;
  data?: JobRoleType | null;
};

export type { JobRoleDetailProps, JobRoleDetailModalProps };
