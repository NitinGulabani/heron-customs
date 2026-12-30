import { CreateContext, DetailContext, ListContext, UpdateContext } from "@/types/api/controller";
import { requireUser } from "@/lib/helper/user.helper";
import { response } from "@/lib/response";
import declarationMessages from "@/messages/declaration";
import {
  ApproveDeclarationDto,
  ClearDeclarationDto,
  CreateDeclarationDto,
  HoldDeclarationDto,
  ListDeclarationsDto,
  LodgeDeclarationDto,
  ReassignDeclarationDto,
  RejectDeclarationDto,
  ReturnDeclarationDto,
  SubmitDeclarationDto,
  UpdateDeclarationDto,
} from "@/schemas/declaration";
import {
  DeclarationCustomsService,
  DeclarationDecisionService,
  DeclarationReviewService,
  DeclarationService,
  DeclarationSubmitService,
} from "@/services/declaration";

const create = async ({ req, data, user }: CreateContext<CreateDeclarationDto>) => {
  const id = await DeclarationService.create({ data, file: req.file, actor: requireUser(user) });
  const result = await DeclarationService.detail({ id, user });

  return response({ data: result, message: declarationMessages.create, status: 201 });
};

const list = async ({ query, user }: ListContext<ListDeclarationsDto>) => {
  const { data, total, page, limit } = await DeclarationService.list({ query, user });

  return response({ data, total, page, limit, message: declarationMessages.list });
};

const filters = async ({ user }: ListContext) => {
  const result = await DeclarationService.filters({ user });

  return response({ data: result, message: declarationMessages.filters.options });
};

const detail = async ({ params, user }: DetailContext) => {
  const result = await DeclarationService.detail({ id: params.id, user });

  return response({ data: result, message: declarationMessages.detail });
};

const update = async ({ params, data, user }: UpdateContext<UpdateDeclarationDto>) => {
  const result = await DeclarationReviewService.update({ id: params.id, data, user });

  return response({ data: result, message: declarationMessages.update });
};

const submit = async ({ params, data, user }: UpdateContext<SubmitDeclarationDto>) => {
  const { version } = data;
  const result = await DeclarationSubmitService.submit({ id: params.id, version, user });
  const { done, autoRejected } = declarationMessages.submit;

  return response({ data: result, message: result.status === "REJECTED" ? autoRejected : done });
};

const approve = async ({ params, data, user }: UpdateContext<ApproveDeclarationDto>) => {
  const { version, comment } = data;
  const result = await DeclarationDecisionService.approve({ id: params.id, version, comment, user });

  return response({ data: result, message: declarationMessages.review.approve });
};

const returnToSender = async ({ params, data, user }: UpdateContext<ReturnDeclarationDto>) => {
  const { version, comment } = data;
  const result = await DeclarationDecisionService.returnToSender({
    id: params.id,
    version,
    comment,
    user,
  });

  return response({ data: result, message: declarationMessages.review.returned });
};

const reject = async ({ params, data, user }: UpdateContext<RejectDeclarationDto>) => {
  const { version, reason } = data;
  const result = await DeclarationDecisionService.reject({ id: params.id, version, reason, user });

  return response({ data: result, message: declarationMessages.review.reject });
};

const approvers = async ({ params, user }: DetailContext) => {
  const result = await DeclarationDecisionService.approvers({ id: params.id, user });

  return response({ data: result, message: declarationMessages.review.approvers });
};

const reassign = async ({ params, data, user }: UpdateContext<ReassignDeclarationDto>) => {
  const { version, fromUserId, toUserId } = data;
  const result = await DeclarationDecisionService.reassign({
    id: params.id,
    version,
    fromUserId,
    toUserId,
    user,
  });

  return response({ data: result, message: declarationMessages.review.reassign });
};

const lodge = async ({ params, data, user }: UpdateContext<LodgeDeclarationDto>) => {
  const { id } = params;
  const { version, lodgementNumber } = data;
  await DeclarationCustomsService.lodge({ id, version, lodgementNumber, actor: requireUser(user) });
  const result = await DeclarationService.detail({ id, user });

  return response({ data: result, message: declarationMessages.customs.lodge });
};

const hold = async ({ params, data, user }: UpdateContext<HoldDeclarationDto>) => {
  const { id } = params;
  const { version, reason } = data;
  await DeclarationCustomsService.hold({ id, version, reason, actor: requireUser(user) });
  const result = await DeclarationService.detail({ id, user });

  return response({ data: result, message: declarationMessages.customs.hold });
};

const clear = async ({ params, data, user }: UpdateContext<ClearDeclarationDto>) => {
  const { id } = params;
  const { version, reference } = data;
  await DeclarationCustomsService.clear({ id, version, reference, actor: requireUser(user) });
  const result = await DeclarationService.detail({ id, user });

  return response({ data: result, message: declarationMessages.customs.clear });
};

// Sends the PDF itself instead of JSON
const file = async ({ params, user, res }: DetailContext) => {
  const { content, fileName } = await DeclarationService.file({ id: params.id, user });

  res.set({
    "Content-Type": "application/pdf",
    "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(fileName)}`,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, no-store",
  });

  return { response: content, status: 200 };
};

const DeclarationController = {
  create,
  list,
  filters,
  detail,
  update,
  submit,
  approve,
  returnToSender,
  reject,
  approvers,
  reassign,
  lodge,
  hold,
  clear,
  file,
};

export default DeclarationController;
