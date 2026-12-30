import { AuditEntity } from "@/enums/audit";

type NamedType = { id: number; name: string };

type AuditEntryType = {
  id: number;
  entityType: AuditEntity;
  entityId: number;
  /** The rule, API key, importer or goods line. Declarations only have a number. */
  entityName: string | null;
  declarationId: number | null;
  action: string;
  /** What each changed field was before and after. */
  changes: Record<string, [unknown, unknown]> | null;
  createdAt: string;
  user: NamedType | null;
  apiKey: (NamedType & { prefix: string }) | null;
};

type AuditPageType = {
  entries: AuditEntryType[];
  /** The names of ids inside the changes. */
  references: { importers: NamedType[]; ports: NamedType[]; users: NamedType[] };
  nextCursor: string | null;
};

type AuditFilters = {
  entityType: AuditEntity | null;
  declarationId: string;
  /** "user.3" or "key.1" */
  who: string | null;
  from: Date | null;
  to: Date | null;
};

export type { AuditEntryType, AuditFilters, AuditPageType };
