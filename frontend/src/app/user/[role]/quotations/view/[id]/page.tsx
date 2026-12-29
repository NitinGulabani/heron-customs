"use client";

import { useParams } from "next/navigation";

import { QuotationDetail, QuotationDetailLoader } from "@/components/view";
import { Error } from "@/components/toolkit";
import { PageLayout } from "@/ui";
import { useApi } from "@/hooks";

const breadCrumb = [
  { label: "Home", href: "user" },
  { label: "Quotations", href: "quotation.list" },
  { label: "View" },
];

const QuotationViewPage = () => {
  const params = useParams<{ id: string }>();

  const { data, isLoading, isError, status } = useApi({
    endpoint: "quotation.detail",
    params: {
      id: params.id,
    },
    enabled: Boolean(params.id),
  });

  return (
    <Error permission="quotation.view" module="quotation" status={isError ? status : undefined}>
      <PageLayout>
        <PageLayout.Header title="View Quotation" breadcrumb={breadCrumb} />

        <PageLayout.Content>
          {isLoading ? <QuotationDetailLoader /> : !data ? <Error status={404} /> : <QuotationDetail data={data} />}
        </PageLayout.Content>
      </PageLayout>
    </Error>
  );
};

export default QuotationViewPage;
