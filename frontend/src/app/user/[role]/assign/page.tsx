"use client";

import { useState } from "react";

import { PageLayout } from "@/ui";
import { AssignPanel, AssignSidebar } from "@/layouts/permission";

const breadCrumb = [
  { label: "Home", href: "user" },
  { label: "Assign Permissions" },
];

export type AssignType = "role" | "user";

const AssignPage = () => {
  const [type, setType] = useState<AssignType>("role");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  return (
    <PageLayout>
      <PageLayout.Header title="Assign Permissions" breadcrumb={breadCrumb} />

      <PageLayout.Content>
        <div className="flex min-h-[calc(100vh-180px)] w-full flex-col gap-3">
          <div className="grid min-h-0 min-w-0 flex-1 w-full grid-cols-1 gap-3 lg:grid-cols-[250px_minmax(0,1fr)]">
            <AssignSidebar
              type={type}
              selectedId={selectedId}
              onTypeChange={setType}
              onSelect={setSelectedId}
            />

            <AssignPanel type={type} selectedId={selectedId} />
          </div>
        </div>
      </PageLayout.Content>
    </PageLayout>
  );
};

export default AssignPage;
