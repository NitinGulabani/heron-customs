"use client";

import { Detail, Section } from "@/ui";

import { DateTime } from "@/components/toolkit";

import { useBranch } from "@/hooks";

import { formatDiscount, modeLabel } from "../helper";
import { GeneralInformationProps } from "./type";

const GeneralInformation = ({
  quotationNumber,
  quotationDate,
  mode,
  discountType,
  discountValue,
  taxCode,
  taxValue,
}: GeneralInformationProps) => {
  const { currency } = useBranch();

  return (
    <Section title="General Information">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Detail label="Quotation Number" value={quotationNumber} />
        <Detail label="Quotation Date" value={<DateTime value={quotationDate} />} />
        <Detail label="Mode" value={modeLabel(mode)} />
        <Detail label="Discount" value={formatDiscount(discountType, discountValue, currency)} />
        <Detail
          label="Tax"
          value={
            taxValue !== null && taxValue !== undefined
              ? `${taxCode ? `${taxCode} ` : ""}${Number(taxValue)}%`
              : null
          }
        />
      </div>
    </Section>
  );
};

export default GeneralInformation;
