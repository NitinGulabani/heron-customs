"use client";

import { PageLayout } from "@/ui/layout";

import { QuotationForm } from "@/components/form";
import { Error } from "@/components/toolkit";

const breadcrumb = [{ label: "Home", href: "user" }, { label: "Quotations", href: "quotation" }, { label: "Create" }];

const QuotationCreatePage = () => {
  return (
    <Error permission="quotation.create" module="quotation">
      <PageLayout>
        <PageLayout.Header title="Create Quotation" breadcrumb={breadcrumb} />

        <PageLayout.Content>
          <QuotationForm />
        </PageLayout.Content>
      </PageLayout>
    </Error>
  );
};

export default QuotationCreatePage;
