import { ApprovalRuleType } from "@/types/approval-rule";

type ApprovalRuleFormProps = {
  data?: ApprovalRuleType | null;
  close: () => void;
};

type ApprovalRuleFormModalProps = ApprovalRuleFormProps & {
  open: boolean;
};

export type { ApprovalRuleFormProps, ApprovalRuleFormModalProps };
