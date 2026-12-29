"use client";

import { useParams } from "next/navigation";

import { BranchDetail, BranchDetailLoader } from "@/components/view";
import { Error } from "@/components/toolkit";
import { PageLayout } from "@/ui";
import { useApi } from "@/hooks";

const breadCrumb = [
  { label: "Home", href: "user" },
  { label: "Branches", href: "branch.list" },
  { label: "View" },
];

const BranchViewPage = () => {
  const params = useParams<{ id: string }>();

  const { data, isLoading, isError, status } = useApi({
    endpoint: "branch.detail",
    params: {
      id: params.id,
    },
    enabled: Boolean(params.id),
  });

  return (
    <Error permission="branch.view" module="branch" status={isError ? status : undefined}>
      <PageLayout>
        <PageLayout.Header title="View Branch" breadcrumb={breadCrumb} />

        <PageLayout.Content>
          {isLoading ? (
            <BranchDetailLoader />
          ) : !data ? (
            <Error status={404} />
          ) : (
            <BranchDetail data={data} />
          )}
        </PageLayout.Content>
      </PageLayout>
    </Error>
  );
};

export default BranchViewPage;
