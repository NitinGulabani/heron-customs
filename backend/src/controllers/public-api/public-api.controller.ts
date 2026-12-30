import { Unauthorized } from "@/exceptions";
import { openApi } from "@/config/api/public/openapi";
import { ControllerContext } from "@/types/api/controller";
import { RequestContext } from "@/types/system";
import {
  PageDto,
  PublicClearDto,
  PublicCreateDto,
  PublicDeclarationsDto,
  PublicHoldDto,
} from "@/schemas/public-api";
import { PublicApiService } from "@/services/public-api";

type Id = { id: number };

const requireKey = ({ apiKey }: RequestContext) => {
  if (!apiKey) throw new Unauthorized();
  return apiKey;
};

const listDeclarations = async (context: ControllerContext<unknown, PublicDeclarationsDto>) => {
  const apiKey = requireKey(context);
  return { response: await PublicApiService.declarations({ apiKey, query: context.query }) };
};

const getDeclaration = async (context: ControllerContext<unknown, object, Id>) => {
  const apiKey = requireKey(context);
  return { response: { data: await PublicApiService.declaration({ apiKey, id: context.params.id }) } };
};

const createDeclaration = async (context: ControllerContext<PublicCreateDto>) => {
  const apiKey = requireKey(context);
  const { data, req } = context;
  const result = await PublicApiService.create({ apiKey, data, file: req.file });
  return { response: { data: result }, status: 201 };
};

const holdDeclaration = async (context: ControllerContext<PublicHoldDto, object, Id>) => {
  const apiKey = requireKey(context);
  const { reason } = context.data;
  const result = await PublicApiService.hold({ apiKey, id: context.params.id, reason });
  return { response: { data: result } };
};

const clearDeclaration = async (context: ControllerContext<PublicClearDto, object, Id>) => {
  const apiKey = requireKey(context);
  const { reference } = context.data;
  const result = await PublicApiService.clear({ apiKey, id: context.params.id, reference });
  return { response: { data: result } };
};

const listImporters = async (context: ControllerContext<unknown, PageDto>) => {
  const apiKey = requireKey(context);
  return { response: await PublicApiService.importers({ apiKey, query: context.query }) };
};

const listPorts = async (context: ControllerContext<unknown, PageDto>) => {
  const apiKey = requireKey(context);
  return { response: await PublicApiService.ports({ apiKey, query: context.query }) };
};

const getOpenApi = async () => ({ response: openApi });

const PublicApiController = {
  listDeclarations,
  getDeclaration,
  createDeclaration,
  holdDeclaration,
  clearDeclaration,
  listImporters,
  listPorts,
  getOpenApi,
};

export default PublicApiController;
