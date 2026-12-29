"use client";

import { Detail, Section } from "@/ui";

import { DateTime, Phone } from "@/components/toolkit";

import { GeneralInformationProps } from "./type";

const GeneralInformation = ({
  name,
  email,
  phone,
  currency,
  dateFormat,
  createdAt,
}: GeneralInformationProps) => {
  return (
    <Section title="General Information">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Detail label="Name" value={name} />
        <Detail label="Email" value={email} />
        <Detail label="Phone" value={<Phone value={phone} />} />
        <Detail label="Currency" value={currency} />
        <Detail label="Date Format" value={dateFormat} />
        <Detail label="Created At" value={<DateTime value={createdAt} />} />
      </div>
    </Section>
  );
};

export default GeneralInformation;
