import { Detail, Section } from "@/ui";

import { IconButton } from "@/components/toolkit";
import { ApproverGroup } from "@/enums/approval-rule";
import { DeclarationStatus, Decision } from "@/enums/declaration";
import { formatInZone, titleCase } from "@/lib/formatter";
import { DeclarationDetailType, ReviewType } from "@/types/declaration";

import { DecisionBadge, PriorityBadge } from "./status";

const GROUP_NAMES: Record<ApproverGroup, string> = {
  [ApproverGroup.ALL_BROKERS]: "any Broker",
  [ApproverGroup.ALL_ADMINS]: "any Admin",
  [ApproverGroup.NAMED_USERS]: "named users",
};

type ReviewDetailsProps = {
  declaration: DeclarationDetailType;
  zone?: string;
  onReassign: (review: ReviewType) => void;
};

/** What the approval rules decided, and who has approved so far. */
const ReviewDetails = ({ declaration, zone, onReassign }: ReviewDetailsProps) => {
  const { requiredApprovals, reviewRound, reviews, status } = declaration;
  if (!reviewRound) return null;

  const isInReview = status === DeclarationStatus.IN_REVIEW;
  const isPending = ({ decision }: ReviewType) => decision === Decision.PENDING;
  // Once it is decided, the people who did not answer no longer matter
  const shown = reviews.filter((review) => !isPending(review) || isInReview);
  const approved = reviews.filter(
    ({ round, decision }) => round === reviewRound && decision === Decision.APPROVED,
  ).length;

  return (
    <Section title="Approvals">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Detail label="Rule" value={declaration.ruleName ?? "No rule matched"} />
        <Detail
          label="Priority"
          value={declaration.priority && <PriorityBadge value={declaration.priority} />}
        />
        {requiredApprovals && (
          <Detail
            label="Approvals"
            value={`${approved} of ${requiredApprovals} from ${
              GROUP_NAMES[declaration.approverGroup ?? ApproverGroup.ALL_BROKERS]
            }`}
          />
        )}
        <Detail label="Submitted by" value={declaration.submittedBy?.name} />
        <Detail label="Submitted" value={formatInZone(declaration.submittedAt, zone)} />
        <Detail
          label="Value in base currency"
          value={`${declaration.baseCurrency ?? ""} ${declaration.baseValue ?? "-"}`}
        />
        <Detail label="Exchange rate" value={declaration.exchangeRate} />
      </div>

      {declaration.rejectReason && (
        <p className="text-sm text-danger">Rejected: {declaration.rejectReason}</p>
      )}

      {shown.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th className="w-16 py-1">Round</th>
                <th>Approver</th>
                <th>Decision</th>
                <th>When</th>
                <th>Comment</th>
                <th className="w-12" />
              </tr>
            </thead>
            <tbody>
              {shown.map((review) => (
                <tr key={review.id} className="border-t border-border align-top">
                  <td className="py-2">{review.round}</td>
                  <td className="py-2">
                    {review.user.name} ({titleCase(review.user.role)})
                  </td>
                  <td className="py-2">
                    <DecisionBadge value={review.decision} />
                  </td>
                  <td className="py-2">{formatInZone(review.decidedAt, zone)}</td>
                  <td className="py-2 whitespace-pre-wrap">{review.comment ?? "-"}</td>
                  <td>
                    {isInReview && isPending(review) && (
                      <IconButton
                        icon="assign"
                        title="Reassign"
                        permission="declaration.reassign"
                        onClick={() => onReassign(review)}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Section>
  );
};

export { ReviewDetails };
