import { useMemo } from "react";

import { Badge, Loader, PageLayout, Section } from "@/ui";
import { alert } from "@/ui/alert/service";
import { EntityAction } from "@/ui/type";

import {
  ApprovalRuleHistory,
  describeCondition,
  describeOutcome,
  RuleNames,
} from "@/components/approval-rule";
import { Error } from "@/components/error";
import { ApprovalRuleFormModal } from "@/components/form";
import { Button, PermissionActions, useAccess } from "@/components/toolkit";
import { PriorityBadge } from "@/components/declaration";

import { MatchType } from "@/enums/approval-rule";
import { useApi, useApiMutation, useCache, useModal, useToast } from "@/hooks";
import { useUser } from "@/stores/user";
import { ApprovalRuleType, ApproverType } from "@/types/approval-rule";

const breadCrumb = [{ label: "Home", href: "user" }, { label: "Approval Rules" }];

const toNames = (items: { id: number; name: string }[] | null) =>
  new Map((items ?? []).map(({ id, name }) => [id, name]));

const ApprovalRulesPage = () => {
  const { user } = useUser();
  const { can } = useAccess();
  const { invalidate } = useCache();
  const { showMessage } = useToast();
  const { open, close, data: modal } = useModal<{ rule?: ApprovalRuleType }>();
  const canView = can("approvalRule.view");

  const { data, isLoading, isError, status } = useApi({
    endpoint: "approvalRule.list",
    enabled: canView,
  });
  const { data: people } = useApi({ endpoint: "approvalRule.approvers", enabled: canView });
  const { data: importers } = useApi({ endpoint: "importer.options", enabled: canView });

  const { mutate: change, isPending } = useApiMutation({
    error: (error) => {
      showMessage(undefined, "error", "Error", error.message ?? "The rule was not changed");
      invalidate("approvalRule.list"); // someone else may have changed the rules
    },
  });

  const names: RuleNames = useMemo(
    () => ({
      baseCurrency: user?.organisation?.baseCurrency ?? "",
      importers: toNames(importers),
      people: toNames(people as ApproverType[] | null),
    }),
    [user, importers, people],
  );

  const rules: ApprovalRuleType[] = data ?? [];

  const move = (rule: ApprovalRuleType, step: -1 | 1) => {
    const ids = rules.map(({ id }) => id);
    const index = ids.indexOf(rule.id);
    [ids[index], ids[index + step]] = [ids[index + step], ids[index]];
    change({ endpoint: "approvalRule.reorder", data: { ids } });
  };

  const handleRemove = async (rule: ApprovalRuleType) => {
    const confirmed = await alert.confirm({
      message: `Delete the rule "${rule.name}"?`,
      type: "warning",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
    });

    if (confirmed) {
      change({ endpoint: "approvalRule.remove", params: { id: rule.id } });
    }
  };

  const actionsFor = (rule: ApprovalRuleType): EntityAction<ApprovalRuleType>[] => [
    {
      title: "Check earlier",
      key: "up",
      permission: "approvalRule.update",
      icon: "chevronUp",
      disabled: isPending || rule.id === rules[0]?.id,
      onClick: () => move(rule, -1),
    },
    {
      title: "Check later",
      key: "down",
      permission: "approvalRule.update",
      icon: "chevronDown",
      disabled: isPending || rule.id === rules.at(-1)?.id,
      onClick: () => move(rule, 1),
    },
    {
      title: "Edit",
      key: "edit",
      permission: "approvalRule.update",
      icon: "edit",
      className: "text-primary-dark",
      onClick: () => open({ rule }),
    },
    {
      title: rule.isActive ? "Turn off" : "Turn on",
      key: "status",
      permission: "approvalRule.update",
      icon: rule.isActive ? "eyeOff" : "eye",
      disabled: isPending,
      onClick: () =>
        change({
          endpoint: "approvalRule.status",
          params: { id: rule.id },
          data: { isActive: !rule.isActive },
        }),
    },
    {
      title: "Delete",
      key: "trash",
      permission: "approvalRule.remove",
      icon: "trash",
      className: "text-danger",
      disabled: isPending,
      onClick: handleRemove,
    },
  ];

  if (!canView) {
    return <Error status={403} />;
  }

  if (isError && !data) {
    return <Error status={status} />;
  }

  return (
    <PageLayout>
      <PageLayout.Header title="Approval Rules" breadcrumb={breadCrumb}>
        <Button
          icon="add"
          label="Add"
          permission="approvalRule.create"
          onClick={() => open({})}
        />
      </PageLayout.Header>

      <PageLayout.Content className="flex-col gap-4">
        <Section title="Rules">
          <p className="text-sm text-muted-foreground">
            Rules are checked from top to bottom when a declaration is submitted, and the first
            one that matches decides. If none match, one Broker must approve it at Normal
            priority.
          </p>

          {isLoading ? (
            <Loader />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead>
                  <tr>
                    <th className="w-10 py-1">No.</th>
                    <th>Name</th>
                    <th>Conditions</th>
                    <th>Outcome</th>
                    <th className="w-24">Priority</th>
                    <th className="w-20">State</th>
                    <th className="w-52">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rules.map((rule, index) => (
                    <tr key={rule.id} className="border-t border-border align-top">
                      <td className="py-2">{index + 1}</td>
                      <td className="py-2 pr-2">{rule.name}</td>
                      <td className="py-2 pr-2">
                        {rule.conditions.map((condition, position) => (
                          <div key={position}>
                            {position > 0 && (
                              <span className="font-medium">
                                {rule.matchType === MatchType.AND ? "and " : "or "}
                              </span>
                            )}
                            {describeCondition(condition, names)}
                          </div>
                        ))}
                      </td>
                      <td className="py-2 pr-2">{describeOutcome(rule, names)}</td>
                      <td className="py-2">
                        {rule.priority ? <PriorityBadge value={rule.priority} /> : "-"}
                      </td>
                      <td className="py-2">
                        <Badge
                          label={rule.isActive ? "On" : "Off"}
                          variant={rule.isActive ? "success" : "default"}
                        />
                      </td>
                      <td className="py-2">
                        <PermissionActions row={rule} actions={actionsFor(rule)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rules.length === 0 && (
                <p className="py-3 text-sm text-muted-foreground">No rules yet.</p>
              )}
            </div>
          )}
        </Section>

        <ApprovalRuleHistory names={names} />
      </PageLayout.Content>

      <ApprovalRuleFormModal open={modal !== null} data={modal?.rule} close={close} />
    </PageLayout>
  );
};

export default ApprovalRulesPage;
