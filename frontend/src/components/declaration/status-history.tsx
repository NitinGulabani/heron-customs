import { Section } from "@/ui";

import { formatInZone } from "@/lib/formatter";
import { StatusHistoryType } from "@/types/declaration";

import { DeclarationStatusBadge } from "./status";

const ACTIONS: Record<string, string> = {
  created: "Uploaded",
  submitted: "Submitted for review",
  auto_rejected: "Submitted, and rejected by a rule",
  approved: "Approved",
  returned: "Returned",
  rejected: "Rejected",
  reassigned: "Reassigned an approval",
  lodged: "Lodged with customs",
  held: "Put on hold by customs",
  cleared: "Cleared by customs",
};

type StatusHistoryProps = { history: StatusHistoryType[]; zone?: string };

const StatusHistory = ({ history, zone }: StatusHistoryProps) => (
  <Section title="Status history">
    {history.length === 0 ? (
      <p className="text-sm text-muted-foreground">Nothing yet.</p>
    ) : (
      <ol className="space-y-3 text-sm">
        {history.map((entry) => (
          <li key={entry.id} className="border-l-2 border-border pl-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium">
                {ACTIONS[entry.action] ?? entry.action}
                {entry.reference && `, ${entry.reference}`}
                {entry.approver && ` to ${entry.approver}`}
              </span>
              {entry.status && <DeclarationStatusBadge value={entry.status} />}
            </div>
            <p className="text-muted-foreground">
              {entry.userName ?? "System"}, {formatInZone(entry.createdAt, zone)}
            </p>
            {entry.comment && <p className="whitespace-pre-wrap">{entry.comment}</p>}
          </li>
        ))}
      </ol>
    )}
  </Section>
);

export { StatusHistory };
