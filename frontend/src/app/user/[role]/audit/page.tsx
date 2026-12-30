import { useState } from "react";
import { useSearchParams } from "react-router-dom";

import { Link, PageLayout } from "@/ui";
import DataGrid from "@/ui/datagrid";
import { DataGridType } from "@/ui/enum";
import { ColumnType } from "@/ui/type";

import { AuditChanges, AuditFilterBar, ENTITY_LABELS, NO_AUDIT_FILTERS, toAuditQuery } from "@/components/audit";
import { Error } from "@/components/error";
import { Button, useAccess } from "@/components/toolkit";

import { AuditEntity } from "@/enums/audit";
import { useApi } from "@/hooks";
import { formatInZone, sentenceCase } from "@/lib/formatter";
import { useUser } from "@/stores/user";
import { AuditEntryType, AuditFilters, AuditPageType } from "@/types/audit";

const breadCrumb = [{ label: "Home", href: "user" }, { label: "Audit History" }];

const EMPTY: AuditPageType = {
  entries: [],
  references: { importers: [], ports: [], users: [] },
  nextCursor: null,
};

const whoOf = ({ user, apiKey }: AuditEntryType) =>
  user?.name ?? (apiKey ? `API key ${apiKey.name}` : "System");

const Subject = ({ entry }: { entry: AuditEntryType }) => {
  const { entityType, entityName, entityId, declarationId } = entry;
  const isDeclaration = entityType === AuditEntity.DECLARATION;

  return (
    <>
      {!isDeclaration && (
        <span className="block">
          {ENTITY_LABELS[entityType]}: {entityName ?? `No. ${entityId}`}
        </span>
      )}
      {declarationId && (
        <Link href="declaration.view" params={{ id: declarationId }} className="underline">
          Declaration {declarationId}
        </Link>
      )}
    </>
  );
};

const AuditPage = () => {
  const { user } = useUser();
  const { can } = useAccess();
  const [searchParams] = useSearchParams(); // from the page of a declaration
  const [filters, setFilters] = useState<AuditFilters>({
    ...NO_AUDIT_FILTERS,
    declarationId: searchParams.get("declaration") ?? "",
  });
  // The cursors that led to this page, so that it is possible to go back
  const [cursors, setCursors] = useState<string[]>([]);
  const cursor = cursors.at(-1);

  const { data, isLoading, isError, status } = useApi({
    endpoint: "audit.list",
    query: { ...toAuditQuery(filters), ...(cursor ? { cursor } : {}) },
    enabled: can("audit.view"),
  });
  const { entries, references, nextCursor }: AuditPageType = data ?? EMPTY;

  const handleFilters = (next: AuditFilters) => {
    setFilters(next);
    setCursors([]);
  };

  const columns: ColumnType<AuditEntryType>[] = [
    {
      header: "When",
      key: "createdAt",
      render: (_, row) => formatInZone(row.createdAt, user?.timezone),
    },
    { header: "Who", key: "user", render: (_, row) => whoOf(row) },
    { header: "What", key: "entityType", render: (_, row) => <Subject entry={row} /> },
    { header: "Action", key: "action", render: (_, row) => sentenceCase(row.action) },
    {
      header: "Changes",
      key: "changes",
      render: (_, row) => (
        <AuditChanges
          entry={row}
          references={references}
          baseCurrency={user?.organisation?.baseCurrency ?? ""}
          zone={user?.organisation?.timezone}
        />
      ),
    },
  ];

  if (!can("audit.view")) {
    return <Error status={403} />;
  }

  if (isError && status === 403) {
    return <Error status={status} />;
  }

  return (
    <PageLayout>
      <PageLayout.Header title="Audit History" breadcrumb={breadCrumb} />

      <PageLayout.Content className="flex-col gap-4">
        <AuditFilterBar value={filters} onChange={handleFilters} />

        {!isLoading && !isError && entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">No changes match these filters.</p>
        ) : (
          <DataGrid
            loading={isLoading}
            error={isError}
            type={DataGridType.TABLE}
            pagination={false}
            data={entries}
            columns={columns}
          />
        )}

        <div className="flex justify-end gap-2">
          <Button
            label="Newer"
            size="sm"
            variant="outline"
            disabled={!cursors.length}
            onClick={() => setCursors((current) => current.slice(0, -1))}
          />
          <Button
            label="Older"
            size="sm"
            variant="outline"
            disabled={!nextCursor || isLoading}
            onClick={() => nextCursor && setCursors((current) => [...current, nextCursor])}
          />
        </div>
      </PageLayout.Content>
    </PageLayout>
  );
};

export default AuditPage;
