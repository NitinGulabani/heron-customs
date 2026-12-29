"use client";

import { PageLayout, Badge } from "@/ui";

import DataGrid from "@/ui/datagrid";
import { ColumnType, EntityAction } from "@/ui/type";
import { DataGridType } from "@/ui/enum";

import { QuotationType } from "@/types/quotation";

import {
  Amount,
  DateTime,
  Error,
  PermissionActions,
  Phone,
  PrintPreview,
  Toolbar,
  useDocumentAction,
} from "@/components/toolkit";

import {
  useApi,
  useApiMutation,
  useRedirect,
  useSearch,
  usePagination,
} from "@/hooks";

import { alert } from "@/ui/alert";

const breadCrumb = [{ label: "Home", href: "user" }, { label: "Quotations" }];

const QuotationPage = () => {
  const { search, setSearch, query: searchQuery } = useSearch();
  const { query: paginationQuery, handlePageChange } = usePagination();
  const hasSearch = Boolean(search.trim());

  const { redirect } = useRedirect();

  const { download, preview, closePreview, previewUrl, open, isPending } =
    useDocumentAction("quotation");

  /* -------------------------------------------------------------------------- */
  /*                                Mutations                                   */
  /* -------------------------------------------------------------------------- */

  const { mutate: remove, isPending: removePending } = useApiMutation();

  const {
    mutate: send,
    isPending: isSending,
    variables: sendVariables,
  } = useApiMutation();

  const {
    mutate: convert,
    isPending: isConverting,
    variables: convertVariables,
  } = useApiMutation({
    success: () => {
      redirect("quotation.list");
    },
  });

  /* -------------------------------------------------------------------------- */
  /*                                  Queries                                   */
  /* -------------------------------------------------------------------------- */

  const quotationQuery = useApi({
    endpoint: "quotation.list",
    query: paginationQuery,
    enabled: !hasSearch,
  });

  const quotationSearchQuery = useApi({
    endpoint: "quotation.search",
    query: { ...searchQuery, ...paginationQuery },
    enabled: hasSearch,
  });

  const activeQuery = hasSearch ? quotationSearchQuery : quotationQuery;

  const {
    data: quotations,
    isLoading,
    isError,
    status,
    code,
    action,
    meta: { total },
  } = activeQuery;

  /* -------------------------------------------------------------------------- */
  /*                                 Handlers                                   */
  /* -------------------------------------------------------------------------- */

  const handleDelete = async (quotation: QuotationType) => {
    const confirmed = await alert.confirm({
      message: `Are you sure you want to delete "${quotation.quotationNumber}"?`,
      type: "warning",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
    });

    if (!confirmed) {
      return;
    }

    remove({
      endpoint: "quotation.remove",
      params: {
        id: String(quotation.id),
      },
    });
  };

  const handleSend = (quotation: QuotationType) => {
    send({
      endpoint: "quotation.send",
      params: {
        id: String(quotation.id),
      },
    });
  };

  const handleConvert = (quotation: QuotationType) => {
    convert({
      endpoint: "quotation.convert",
      params: {
        id: String(quotation.id),
      },
    });
  };

  /* -------------------------------------------------------------------------- */
  /*                                  Actions                                   */
  /* -------------------------------------------------------------------------- */

  const actions: EntityAction<QuotationType>[] = [
    {
      title: "View",
      key: "view",
      icon: "eye",
      onClick: (row) => redirect("quotation.view", { id: row?.id }),
      className: "text-info hover:text-info/70",
    },
    {
      title: "Edit",
      key: "edit",
      permission: "quotation.update",
      icon: "edit",
      onClick: (row) => redirect("quotation.update", { id: row?.id }),
      className: "text-primary-dark hover:text-primary",
    },
    {
      title: "Copy",
      key: "copy",
      permission: "quotation.create",
      icon: "file",
      onClick: (row) => redirect("quotation.copy", { id: row?.id }),
      className: "text-warning hover:text-warning/50",
    },
    {
      title: "Download",
      key: "download",
      icon: "download",
      onClick: (row) => download(row.id),
      loading: (row) => isPending(row.id),
      className: "text-info hover:text-info/70",
    },
    {
      title: "Print",
      key: "print",
      icon: "print",
      onClick: (row) => preview(row.id),
      loading: (row) => isPending(row.id),
      className: "text-muted-foreground hover:text-foreground",
    },
    {
      title: "Send to WhatsApp",
      key: "whatsapp",
      permission: "whatsapp.quotation",
      icon: "whatsapp",
      onClick: handleSend,
      loading: (row) =>
        isSending && sendVariables?.params?.id === String(row.id),
      className: "text-success hover:text-success/70",
    },
    {
      title: "Convert to Invoice",
      key: "convert",
      permission: "invoice.create",
      icon: "convert",
      onClick: handleConvert,
      loading: (row) =>
        isConverting && convertVariables?.params?.id === String(row.id),
      className: "text-warning hover:text-warning/70",
    },
    {
      title: "Delete",
      key: "delete",
      permission: "quotation.remove",
      icon: "trash",
      onClick: handleDelete,
      disabled: removePending,
      className: "text-danger hover:text-danger/70",
    },
  ];

  /* -------------------------------------------------------------------------- */
  /*                                  Columns                                   */
  /* -------------------------------------------------------------------------- */

  const columns: ColumnType<QuotationType>[] = [
    {
      header: "#",
      key: "id",
      render: (_, __, index) => index + 1,
    },
    {
      header: "Quotation No.",
      key: "quotationNumber",
    },
    {
      header: "Customer",
      key: "customer",
      render: (_, row) => (
        <div className="flex flex-col text-nowrap">
          <span>
            {row?.customer?.companyName || row?.customer?.name || "-"}
          </span>

          {row.customer?.phone && (
            <Phone value={row.customer.phone} className="text-xs opacity-60" />
          )}
        </div>
      ),
    },
    {
      header: "Quotation Date",
      key: "quotationDate",
      render: (value) => <DateTime value={value} />,
    },
    {
      header: "Total",
      key: "totalAmount",
      render: (_, row) => <Amount data={row} roundOff={row.isRoundOff} />,
    },
    {
      header: "Created At",
      key: "createdAt",
      render: (value) => <DateTime value={value} />,
    },
    {
      header: "Last Updated",
      key: "updatedAt",
      render: (value) => <DateTime value={value} />,
    },
    {
      header: "Actions",
      key: "id",
      render: (_, row) => <PermissionActions row={row} actions={actions} />,
    },
  ];

  /* -------------------------------------------------------------------------- */
  /*                                  Render                                    */
  /* -------------------------------------------------------------------------- */

  return (
    <Error
      permission="quotation.view"
      module="quotation"
      status={isError && !quotations ? status : undefined}
      code={code}
      action={action}
    >
      <PageLayout>
        <PageLayout.Header title="Quotations" breadcrumb={breadCrumb}>
          <Toolbar
            search={search}
            onSearch={setSearch}
            onCreate={() => redirect("quotation.create")}
            permission="quotation.create"
          />
        </PageLayout.Header>

        <PageLayout.Content>
          <DataGrid
            loading={isLoading}
            error={isError}
            type={DataGridType.TABLE}
            server
            total={total}
            onPageChange={handlePageChange}
            data={quotations ?? []}
            columns={columns}
          />
        </PageLayout.Content>

        <PrintPreview open={open} close={closePreview} url={previewUrl} />
      </PageLayout>
    </Error>
  );
};

export default QuotationPage;
