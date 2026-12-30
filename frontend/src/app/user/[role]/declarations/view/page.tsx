import { useState } from "react";
import { useParams } from "react-router-dom";

import { Detail, Loader, PageLayout, Section } from "@/ui";

import {
  CustomsDetails,
  DeadlineMarkBadge,
  DeclarationStatusBadge,
  InvoiceDetails,
  InvoicePreview,
  ReviewDetails,
  StatusHistory,
  refreshWhileReading,
} from "@/components/declaration";
import { Error } from "@/components/error";
import {
  CustomsActions,
  DecisionActions,
  DeclarationReviewForm,
  ReassignModal,
} from "@/components/form";
import { useAccess } from "@/components/toolkit";

import { useApi } from "@/hooks";
import { DeclarationStatus, Decision } from "@/enums/declaration";
import { formatDay, formatInZone } from "@/lib/formatter";
import { useUser } from "@/stores/user";
import { DeclarationDetailType, ReviewType } from "@/types/declaration";

const EDITABLE = [DeclarationStatus.RECEIVED, DeclarationStatus.RETURNED];

const DeclarationViewPage = () => {
  const { id = "" } = useParams();
  const { user } = useUser();
  const { can } = useAccess();
  const [reassigning, setReassigning] = useState<ReviewType | null>(null);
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
  const canDecide =
    can("declaration.decide") &&
    declaration.status === DeclarationStatus.IN_REVIEW &&
    declaration.reviews.some(
      (review) =>
        review.round === declaration.reviewRound &&
        review.decision === Decision.PENDING &&
        review.user.id === user?.id,
    );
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
            <Detail
              label="Deadline"
              value={
                <span className="flex flex-wrap items-center gap-2">
                  {formatInZone(declaration.deadlineAt, zone)}
                  <DeadlineMarkBadge value={declaration.mark} />
                </span>
              }
            />
            <Detail label="Received" value={formatInZone(declaration.createdAt, zone)} />
            {declaration.externalReference && (
              <Detail label="External reference" value={declaration.externalReference} />
            )}
          </div>
        </Section>

        {canDecide && <DecisionActions declaration={declaration} />}
        {can("declaration.customs") && <CustomsActions declaration={declaration} />}

        <CustomsDetails declaration={declaration} zone={zone} />

        <ReviewDetails declaration={declaration} zone={zone} onReassign={setReassigning} />

        {canEdit ? (
          <DeclarationReviewForm key={declaration.id} declaration={declaration} />
        ) : (
          <InvoiceDetails declaration={declaration} />
        )}

        <Section title="Document">
          <InvoicePreview id={id} fileName={declaration.fileName} />
        </Section>
        <StatusHistory history={declaration.history} zone={zone} />
      </PageLayout.Content>

      <ReassignModal
        declaration={declaration}
        review={reassigning}
        close={() => setReassigning(null)}
      />
    </PageLayout>
  );
};

export default DeclarationViewPage;
