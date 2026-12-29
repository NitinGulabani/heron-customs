"use client";

import { BranchForm } from "@/components/form";
import { Error } from "@/components/toolkit";
import { PageLayout } from "@/ui";

const breadCrumb = [{ label: "Home", href: "user" }, { label: "Branches", href: "branch.list" }, { label: "Create" }];

const BranchCreatePage = () => {
  return (
    <Error permission="branch.create" module="branch">
      <PageLayout>
        <PageLayout.Header title="Create Branch" breadcrumb={breadCrumb} />
        <PageLayout.Content>
          <BranchForm />
        </PageLayout.Content>
      </PageLayout>
    </Error>
  );
};

export default BranchCreatePage;
