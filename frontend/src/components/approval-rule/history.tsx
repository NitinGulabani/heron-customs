import { Section } from "@/ui";
import DataGrid from "@/ui/datagrid";
import { DataGridType } from "@/ui/enum";
import { ColumnType } from "@/ui/type";

import { useApi, usePagination } from "@/hooks";
import { formatInZone, sentenceCase } from "@/lib/formatter";
import { useUser } from "@/stores/user";
import { RuleHistoryType } from "@/types/approval-rule";

import { describeChange, RuleNames } from "./describe";

const FIELD_NAMES: Record<string, string> = {
  name: "Name",
  isActive: "Active",
  matchType: "Conditions combined with",
  conditions: "Conditions",
  outcome: "Outcome",
  requiredApprovals: "Approvals needed",
  approverGroup: "Approvers",
  approverUserIds: "Named users",
  priority: "Priority",
  rejectReason: "Reason",
  position: "Position",
};

const Changes = ({ entry, names }: { entry: RuleHistoryType; names: RuleNames }) => (
  <ul className="space-y-0.5 whitespace-normal">
    {Object.entries(entry.changes ?? {}).map(([field, [before, after]]) => (
      <li key={field}>
        <span className="font-medium">{FIELD_NAMES[field] ?? field}:</span>{" "}
        {before !== null && entry.action !== "removed" && (
          <>{describeChange(field, before, names)} &rarr; </>
        )}
        {describeChange(field, entry.action === "removed" ? before : after, names)}
      </li>
    ))}
  </ul>
);

const ApprovalRuleHistory = ({ names }: { names: RuleNames }) => {
  const { user } = useUser();
  const { query, handlePageChange } = usePagination();
  const {
    data: entries,
    isLoading,
    isError,
    meta: { total },
  } = useApi({ endpoint: "approvalRule.history", query });

  const columns: ColumnType<RuleHistoryType>[] = [
    {
      header: "When",
      key: "createdAt",
      render: (_, row) => formatInZone(row.createdAt, user?.timezone),
    },
    { header: "Who", key: "user", render: (_, row) => row.user?.name ?? "System" },
    { header: "Rule", key: "ruleName" },
    { header: "Action", key: "action", render: (_, row) => sentenceCase(row.action) },
    { header: "Changes", key: "changes", render: (_, row) => <Changes entry={row} names={names} /> },
  ];

  return (
    <Section title="History">
      <DataGrid
        loading={isLoading}
        error={isError}
        type={DataGridType.TABLE}
        server
        total={total}
        onPageChange={handlePageChange}
        data={entries ?? []}
        columns={columns}
      />
    </Section>
  );
};

export { ApprovalRuleHistory };
