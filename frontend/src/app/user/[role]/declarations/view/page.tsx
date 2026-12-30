import { useParams } from "react-router-dom";

import { Detail, Loader, PageLayout, Section } from "@/ui";

import {
  DeclarationStatusBadge,
  InvoiceDetails,
  InvoicePreview,
  refreshWhileReading,
} from "@/components/declaration";
import { Error } from "@/components/error";
import { DeclarationReviewForm } from "@/components/form";
import { useAccess } from "@/components/toolkit";

import { useApi } from "@/hooks";
import { DeclarationStatus } from "@/enums/declaration";
import { formatDay, formatInZone } from "@/lib/formatter";
import { useUser } from "@/stores/user";
import { DeclarationDetailType } from "@/types/declaration";

const EDITABLE = [DeclarationStatus.RECEIVED, DeclarationStatus.RETURNED];

const DeclarationViewPage = () => {
  const { id = "" } = useParams();
  const { user } = useUser();
  const { can } = useAccess();
  const { data, isLoading, status } = useApi({
    endpoint: "declaration.detail",
    params: { id },
    refresh: refreshWhileReading,
  });

  const declaration: DeclarationDetailType | null = data;

  if (isLoading) {
    return <Loader />;
  }

  if (!declaration) {
    return <Error status={status} />;
  }

  const { importer, port } = declaration;
  const canEdit = can("declaration.update") && EDITABLE.includes(declaration.status);
  const zone = user?.organisation?.timezone;

  return (
    <PageLayout>
      <PageLayout.Header
        title={`Declaration ${declaration.id}`}
        back
        breadcrumb={[
          { label: "Home", href: "user" },
          { label: "Declarations", href: "declaration" },
          { label: String(declaration.id) },
        ]}
      />

      <PageLayout.Content className="flex-col gap-4">
        <Section title="Shipment">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <Detail label="State" value={<DeclarationStatusBadge value={declaration.status} />} />
            <Detail label="Importer" value={importer.name} />
            <Detail label="Port of entry" value={port.name} />
            <Detail label="Expected arrival" value={formatDay(declaration.arrivalDate)} />
            <Detail label="Deadline" value={formatInZone(declaration.deadlineAt, zone)} />
            <Detail label="Received" value={formatInZone(declaration.createdAt, zone)} />
          </div>
        </Section>

        {canEdit ? (
          <DeclarationReviewForm key={declaration.id} declaration={declaration} />
        ) : (
          <InvoiceDetails declaration={declaration} />
        )}

        <Section title="Document">
          <InvoicePreview id={id} fileName={declaration.fileName} />
        </Section>
      </PageLayout.Content>
    </PageLayout>
  );
};

export default DeclarationViewPage;
