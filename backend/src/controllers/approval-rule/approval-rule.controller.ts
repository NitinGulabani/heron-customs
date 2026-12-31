import { CreateContext, ListContext, RemoveContext, UpdateContext } from "@/types/api/controller";
import { RequestContext } from "@/types/system";
import { response } from "@/lib/response";
import approvalRuleMessages from "@/messages/approval-rule";
import { ReorderRulesDto, RuleDto, RulePreviewDto, RuleStatusDto } from "@/schemas/approval-rule";
import { ApprovalRuleService } from "@/services/approval-rule";

const create = async ({ data, user }: CreateContext<RuleDto>) => {
  const result = await ApprovalRuleService.create({ data, user });

  return response({ data: result, message: approvalRuleMessages.create, status: 201 });
};

const list = async ({ user }: RequestContext) => {
  const result = await ApprovalRuleService.list({ user });

  return response({ data: result, message: approvalRuleMessages.list });
};

const approvers = async ({ user }: RequestContext) => {
  const result = await ApprovalRuleService.approvers({ user });

  return response({ data: result, message: approvalRuleMessages.approvers });
};

const history = async ({ query, user }: ListContext) => {
  const { data, total, page, limit } = await ApprovalRuleService.history({ query, user });

  return response({ data, total, page, limit, message: approvalRuleMessages.history });
};

const preview = async ({ data, user }: CreateContext<RulePreviewDto>) => {
  const result = await ApprovalRuleService.preview({ data, user });

  return response({ data: result, message: approvalRuleMessages.preview });
};

const update = async ({ params, data, user }: UpdateContext<RuleDto>) => {
  const result = await ApprovalRuleService.update({ id: params.id, data, user });

  return response({ data: result, message: approvalRuleMessages.update });
};

const status = async ({ params, data, user }: UpdateContext<RuleStatusDto>) => {
  const result = await ApprovalRuleService.updateStatus({
    id: params.id,
    isActive: data.isActive,
    user,
  });

  return response({
    data: result,
    message: data.isActive ? approvalRuleMessages.turnedOn : approvalRuleMessages.turnedOff,
  });
};

const reorder = async ({ data, user }: CreateContext<ReorderRulesDto>) => {
  const result = await ApprovalRuleService.reorder({ ids: data.ids, user });

  return response({ data: result, message: approvalRuleMessages.reorder });
};

const remove = async ({ params, user }: RemoveContext) => {
  const result = await ApprovalRuleService.remove({ id: params.id, user });

  return response({ data: result, message: approvalRuleMessages.remove });
};

const ApprovalRuleController = {
  create,
  list,
  approvers,
  history,
  preview,
  update,
  status,
  reorder,
  remove,
};

export default ApprovalRuleController;
