"use client";

import { useParams } from "next/navigation";

import { QuotationForm } from "@/components/form";
import { Error } from "@/components/toolkit";
import { PageLayout } from "@/ui";
import { useApi } from "@/hooks";
import { FormAction } from "@/enums";

const breadCrumb = [
  { label: "Home", href: "user" },
  { label: "Quotations", href: "quotation.list" },
  { label: "Copy" },
];

const QuotationCopyPage = () => {
  const params = useParams<{ id: string }>();

  const { data, isLoading, isError, status } = useApi({
    endpoint: "quotation.detail",
    params: {
      id: params.id,
    },
    enabled: Boolean(params.id),
  });

  return (
    <Error permission="quotation.create" module="quotation" status={isError ? status : undefined}>
      <PageLayout>
        <PageLayout.Header title="Copy Quotation" breadcrumb={breadCrumb} />

        <PageLayout.Content>
          {isLoading ? (
            <div>Loading...</div>
          ) : !data ? (
            <Error status={404} />
          ) : (
            <QuotationForm action={FormAction.CREATE} copy data={data} />
          )}
        </PageLayout.Content>
      </PageLayout>
    </Error>
  );
};

export default QuotationCopyPage;
