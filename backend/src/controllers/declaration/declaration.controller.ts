import { CreateContext, DetailContext, ListContext, UpdateContext } from "@/types/api/controller";
import { response } from "@/lib/response";
import declarationMessages from "@/messages/declaration";
import { CreateDeclarationDto, UpdateDeclarationDto } from "@/schemas/declaration";
import { DeclarationReviewService, DeclarationService } from "@/services/declaration";

const create = async ({ req, data, user }: CreateContext<CreateDeclarationDto>) => {
  const result = await DeclarationService.create({ data, file: req.file, user });

  return response({ data: result, message: declarationMessages.create, status: 201 });
};

const list = async ({ query, user }: ListContext) => {
  const { data, total, page, limit } = await DeclarationService.list({ query, user });

  return response({ data, total, page, limit, message: declarationMessages.list });
};

const detail = async ({ params, user }: DetailContext) => {
  const result = await DeclarationService.detail({ id: params.id, user });

  return response({ data: result, message: declarationMessages.detail });
};

const update = async ({ params, data, user }: UpdateContext<UpdateDeclarationDto>) => {
  const result = await DeclarationReviewService.update({ id: params.id, data, user });

  return response({ data: result, message: declarationMessages.update });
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

const DeclarationController = { create, list, detail, update, file };

export default DeclarationController;
