import { Detail, Section } from "@/ui";

import { formatInZone } from "@/lib/formatter";
import { DeclarationDetailType } from "@/types/declaration";

type CustomsDetailsProps = { declaration: DeclarationDetailType; zone?: string };

/** What was recorded after the declaration was lodged. */
const CustomsDetails = ({ declaration, zone }: CustomsDetailsProps) => {
  const { lodgedAt, heldAt, clearedAt } = declaration;
  if (!lodgedAt) return null;

  return (
    <Section title="Customs">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Detail label="Lodgement number" value={declaration.lodgementNumber} />
        <Detail label="Lodged" value={formatInZone(lodgedAt, zone)} />
        {clearedAt && (
          <>
            <Detail label="Clearance reference" value={declaration.clearanceReference} />
            <Detail label="Cleared" value={formatInZone(clearedAt, zone)} />
          </>
        )}
        {heldAt && (
          <>
            <Detail label="Last held" value={formatInZone(heldAt, zone)} />
            <Detail
              label="Hold reason"
              value={declaration.holdReason}
              valueClassName="whitespace-pre-wrap"
            />
          </>
        )}
      </div>
    </Section>
  );
};

export { CustomsDetails };
