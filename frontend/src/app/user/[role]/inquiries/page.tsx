"use client";

import { PageLayout } from "@/ui/layout";
import DataGrid from "@/ui/datagrid";
import DataGridActions from "@/ui/datagrid/actions";

import { ColumnType, EntityAction } from "@/ui/type";
import { DataGridType } from "@/ui/enum";

import { DateTime, Description, Toolbar } from "@/components/toolkit";
import { InquiryDetailModal } from "@/components/view";

import { useApi, useModal, useSearch, usePagination } from "@/hooks";
import { InquiryType } from "@/types/inquiry";

import { Error } from "@/components/error";

const breadCrumb = [{ label: "Home", href: "user" }, { label: "Inquiries" }];

const InquiryPage = () => {
  const { search, setSearch, query: searchQuery } = useSearch();
  const { query: paginationQuery, handlePageChange } = usePagination();
  const hasSearch = Boolean(search.trim());

  const {
    open: openModal,
    close: closeModal,
    data: modalData,
  } = useModal<{
    inquiry?: InquiryType;
  }>();

  const inquiryQuery = useApi({
    endpoint: "inquiry.list",
    query: paginationQuery,
    enabled: !hasSearch,
  });

  const inquirySearchQuery = useApi({
    endpoint: "inquiry.search",
    query: { ...searchQuery, ...paginationQuery },
    enabled: hasSearch,
  });

  const activeQuery = hasSearch ? inquirySearchQuery : inquiryQuery;

  const {
    data: inquiries,
    isLoading,
    isError,
    status,
    meta: { total },
  } = activeQuery;


  const handleView = (inquiry: InquiryType) => {
    openModal({ inquiry });
  };

  const actions: EntityAction<InquiryType>[] = [
    {
      title: "View",
      key: "view",
      icon: "eye",
      onClick: handleView,
      className: "text-info",
      buttonProps: {
        size: "xs",
      },
    },
  ];

  const columns: ColumnType<InquiryType>[] = [
    {
      header: "#",
      key: "id",
      render: (_, __, index) => index + 1,
    },
    {
      header: "Name",
      key: "name",
      render: (value) => value || "-",
    },
    {
      header: "Email",
      key: "email",
      render: (value) => value || "-",
    },
    {
      header: "Subject",
      key: "subject",
      render: (value) => <Description value={value} lineClamp={1} />,
    },
    {
      header: "Submitted At",
      key: "createdAt",
      render: (value) => <DateTime value={value} />,
    },
    {
      header: "Actions",
      key: "id",
      render: (_, row) => <DataGridActions row={row} actions={actions} />,
    },
  ];

  if (isError && !inquiries) {
    return <Error status={status} />;
  }

  return (
    <PageLayout>
      <PageLayout.Header title="Inquiries" breadcrumb={breadCrumb}>
        <Toolbar search={search} onSearch={setSearch} />
      </PageLayout.Header>

      <PageLayout.Content>
        <DataGrid
          loading={isLoading}
          error={isError}
          type={DataGridType.TABLE}
          server
          total={total}
          onPageChange={handlePageChange}
          data={inquiries ?? []}
          columns={columns}
        />
      </PageLayout.Content>

      <InquiryDetailModal
        open={modalData !== null}
        data={modalData?.inquiry}
        close={closeModal}
      />
    </PageLayout>
  );
};

export default InquiryPage;
