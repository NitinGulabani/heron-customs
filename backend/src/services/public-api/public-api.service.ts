import { NotFound } from "@/exceptions";
import declarationMessages from "@/messages/declaration";
import { DeclarationRepository } from "@/repositories/declaration";
import { ImporterRepository } from "@/repositories/importer";
import { PortRepository } from "@/repositories/port";
import {
  PageDto,
  PublicClearDto,
  PublicCreateDto,
  PublicDeclarationsDto,
  PublicHoldDto,
  toCursor,
} from "@/schemas/public-api";
import type { UploadedInvoice } from "@/services/declaration";
import { DeclarationCustomsService, DeclarationService } from "@/services/declaration";
import { organisationDeclarations } from "@/services/declaration/visibility";
import type { PartnerKey } from "@/types/auth";
import { toPublicDeclaration, toPublicDetail } from "./serializer";

type KeyType = { apiKey: PartnerKey };

// The audit log keeps the key, and people see its name
const toActor = ({ id, organisationId, name }: PartnerKey) => ({
  organisationId,
  apiKeyId: id,
  name: `API key ${name}`,
});

// Pages follow the id, which never changes. A declaration that is changed
// while a partner reads the pages is not repeated, and none is skipped.
const readPage = async <T extends { id: number }>(
  { cursor: afterId, limit }: PageDto,
  find: (page: { afterId?: number; take: number }) => Promise<T[]>,
) => {
  const rows = await find({ afterId, take: limit + 1 }); // one more shows if there is a next page
  const data = rows.slice(0, limit);
  const last = data.at(-1);
  return { data, nextCursor: rows.length > limit && last ? toCursor(last.id) : null };
};

const declarations = async ({ apiKey, query }: KeyType & { query: PublicDeclarationsDto }) => {
  const { status, changedSince, ...page } = query;

  const { data, nextCursor } = await readPage(page, ({ afterId, take }) =>
    DeclarationRepository.findPublicPage({
      condition: organisationDeclarations(apiKey.organisationId),
      status,
      changedSince,
      afterId,
      take,
    }),
  );
  return { data: data.map(toPublicDeclaration), nextCursor };
};

const declaration = async ({ apiKey, id }: KeyType & { id: number }) => {
  const saved = await DeclarationRepository.findPublicById({
    id,
    condition: organisationDeclarations(apiKey.organisationId),
  });
  if (!saved) throw new NotFound(declarationMessages.notFound);
  return toPublicDetail(saved);
};

const create = async ({
  apiKey,
  data,
  file,
}: KeyType & { data: PublicCreateDto; file?: UploadedInvoice }) => {
  const id = await DeclarationService.create({ data, file, actor: toActor(apiKey) });
  return declaration({ apiKey, id });
};

const hold = async ({ apiKey, id, reason }: KeyType & PublicHoldDto & { id: number }) => {
  await DeclarationCustomsService.hold({ id, reason, actor: toActor(apiKey) });
  return declaration({ apiKey, id });
};

const clear = async ({ apiKey, id, reference }: KeyType & PublicClearDto & { id: number }) => {
  await DeclarationCustomsService.clear({ id, reference, actor: toActor(apiKey) });
  return declaration({ apiKey, id });
};

const importers = async ({ apiKey, query }: KeyType & { query: PageDto }) => {
  return readPage(query, (page) => ImporterRepository.findPublicPage(apiKey.organisationId, page));
};

const ports = async ({ apiKey, query }: KeyType & { query: PageDto }) => {
  return readPage(query, (page) => PortRepository.findPublicPage(apiKey.organisationId, page));
};

const PublicApiService = { declarations, declaration, create, hold, clear, importers, ports };

export default PublicApiService;
