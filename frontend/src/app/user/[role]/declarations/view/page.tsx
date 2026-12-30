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
  Viewers,
  refreshWhileReading,
} from "@/components/declaration";
import { Error } from "@/components/error";
import {
  CustomsActions,
  DecisionActions,
  DeclarationReviewForm,
  ReassignModal,
} from "@/components/form";
import { Button, useAccess } from "@/components/toolkit";

import { useApi, useViewers } from "@/hooks";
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
  // What someone is typing stays on the page, whatever others change
  const [isEditing, setIsEditing] = useState(false);
  const [isDeciding, setIsDeciding] = useState(false);
  const viewers = useViewers(Number(id) || null);
  const { data, isLoading, status, error } = useApi({
    endpoint: "declaration.detail",
    params: { id },
    refresh: refreshWhileReading,
  });

  const declaration: DeclarationDetailType | null = data;

  if (isLoading) {
    return <Loader />;
  }

  // A Broker loses sight of a declaration when a colleague decides on it
  const isGone = error?.status === 404 && !isDeciding;

  if (!declaration || isGone) {
    return <Error status={error?.status ?? status} />;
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
      >
        <Button
          label="Audit history"
          icon="clipboard"
          variant="outline"
          permission="audit.view"
          href="audit"
          linkProps={{ searchParams: { declaration: declaration.id } }}
        />
      </PageLayout.Header>

      <PageLayout.Content className="flex-col gap-4">
        <Viewers viewers={viewers} />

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

        <DecisionActions
          declaration={declaration}
          canDecide={canDecide}
          onTyping={setIsDeciding}
        />
        {can("declaration.customs") && <CustomsActions declaration={declaration} />}

        <CustomsDetails declaration={declaration} zone={zone} />

        <ReviewDetails declaration={declaration} zone={zone} onReassign={setReassigning} />

        {canEdit || isEditing ? (
          <DeclarationReviewForm
            key={declaration.id}
            declaration={declaration}
            onTyping={setIsEditing}
          />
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
