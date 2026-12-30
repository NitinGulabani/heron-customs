import { ListContext, CreateContext, DetailContext, UpdateContext } from "@/types/api/controller";
import { RequestContext } from "@/types/system";
import { response } from "@/lib/response";
import importerMessages from "@/messages/importer";
import { CreateImporterDto, UpdateImporterDto } from "@/schemas/importer";
import { ImporterService } from "@/services/importer";

const create = async ({ data, user }: CreateContext<CreateImporterDto>) => {
  const result = await ImporterService.create({ data, user });

  return response({ data: result, message: importerMessages.create, status: 201 });
};

const list = async ({ query, user }: ListContext) => {
  const { data, total, page, limit } = await ImporterService.list({ query, user });

  return response({ data, total, page, limit, message: importerMessages.list });
};

const options = async ({ user }: RequestContext) => {
  const result = await ImporterService.options({ user });

  return response({ data: result, message: importerMessages.list });
};

const detail = async ({ params, user }: DetailContext) => {
  const result = await ImporterService.detail({ id: params.id, user });

  return response({ data: result, message: importerMessages.detail });
};

const update = async ({ params, data, user }: UpdateContext<UpdateImporterDto>) => {
  const result = await ImporterService.update({ id: params.id, data, user });

  return response({ data: result, message: importerMessages.update });
};

const ImporterController = { create, list, options, detail, update };

export default ImporterController;
