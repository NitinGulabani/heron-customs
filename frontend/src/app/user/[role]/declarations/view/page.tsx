import { useParams } from "react-router-dom";

import { Detail, Loader, PageLayout, Section } from "@/ui";

import {
  DeclarationStatusBadge,
  InvoicePreview,
  ReadingStatusBadge,
} from "@/components/declaration";
import { Error } from "@/components/error";

import { useApi } from "@/hooks";
import {
  formatCountryCode,
  formatDay,
  formatHsCode,
  formatInZone,
  titleCase,
} from "@/lib/formatter";
import { useUser } from "@/stores/user";
import { DeclarationDetailType } from "@/types/declaration";

const DeclarationViewPage = () => {
  const { id = "" } = useParams();
  const { user } = useUser();
  const { data, isLoading, status } = useApi({
    endpoint: "declaration.detail",
    params: { id },
  });

  const declaration: DeclarationDetailType | null = data;

  if (isLoading) {
    return <Loader />;
  }

  if (!declaration) {
    return <Error status={status} />;
  }

  const { importer, port, lines } = declaration;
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

        <Section title="Invoice values">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <Detail
              label="Invoice reading"
              value={<ReadingStatusBadge value={declaration.readingStatus} />}
            />
            <Detail label="Exporter" value={declaration.exporterName} />
            <Detail label="Invoice number" value={declaration.invoiceNumber} />
            <Detail label="Invoice date" value={formatDay(declaration.invoiceDate)} />
            <Detail
              label="Total value"
              value={
                declaration.totalValue &&
                `${declaration.currency ?? ""} ${declaration.totalValue}`
              }
            />
            <Detail
              label="Gross weight"
              value={declaration.grossWeightKg && `${declaration.grossWeightKg} kg`}
            />
            <Detail
              label="Country of origin"
              value={formatCountryCode(declaration.originCountry)}
            />
            <Detail
              label="Category"
              value={declaration.category && titleCase(declaration.category)}
            />
          </div>
          {declaration.readingError && (
            <p className="text-sm text-danger">{declaration.readingError}</p>
          )}
        </Section>

        <Section title="Goods lines">
          {lines.length === 0 ? (
            <p className="text-sm text-muted-foreground">No goods lines yet.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  <th className="py-1">Description</th>
                  <th>HS code</th>
                  <th>Quantity</th>
                  <th>Net weight (kg)</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line) => (
                  <tr key={line.id} className="border-t border-border">
                    <td className="py-1">{line.description}</td>
                    <td>{formatHsCode(line.hsCode)}</td>
                    <td>{line.quantity ?? "-"}</td>
                    <td>{line.netWeightKg ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Section>

        <Section title="Document">
          <InvoicePreview id={id} fileName={declaration.fileName} />
        </Section>
      </PageLayout.Content>
    </PageLayout>
  );
};

export default DeclarationViewPage;
