"use client";

import { useParams } from "next/navigation";

import { BranchForm } from "@/components/form";
import { Error } from "@/components/toolkit";
import { PageLayout } from "@/ui";
import { useApi } from "@/hooks";
import { FormAction } from "@/enums";

const breadCrumb = [{ label: "Home", href: "user" }, { label: "Branches", href: "branch.list" }, { label: "Update" }];

const BranchUpdatePage = () => {
  const params = useParams<{ id: string }>();

  const { data, isLoading, isError, status } = useApi({
    endpoint: "branch.detail",
    params: {
      id: params.id,
    },
    enabled: Boolean(params.id),
  });

  return (
    <Error permission="branch.update" module="branch" status={isError ? status : undefined}>
      <PageLayout>
        <PageLayout.Header title="Update Branch" breadcrumb={breadCrumb} />

        <PageLayout.Content>
          {isLoading ? <div>Loading...</div> : !data ? <Error status={404} /> : <BranchForm action={FormAction.UPDATE} data={data} />}
        </PageLayout.Content>
      </PageLayout>
    </Error>
  );
};

export default BranchUpdatePage;
