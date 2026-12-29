"use client";

import { Input } from "@/ui/input";
import { AccountInputProps } from "./type";

const AccountInput: React.FC<AccountInputProps> = ({ name, control, label, required }) => {
  const fields = (
    <div className="grid grid-cols-1 gap-7 py-2 sm:grid-cols-2 lg:grid-cols-3">
      <Input name={`${name}.bankName`} control={control} label="Bank" placeholder="Bank name" required={required} />

      <Input name={`${name}.accountNumber`} control={control} label="Account Number" placeholder="Account No." />

      <Input name={`${name}.ifscCode`} control={control} label="IFSC Code" placeholder="IFSC code" />

      <Input name={`${name}.upiId`} control={control} label="UPI ID" placeholder="UPI ID" />

      <Input name={`${name}.upiNumber`} control={control} label="UPI Number" placeholder="UPI number" />
    </div>
  );

  if (!label) {
    return fields;
  }

  return (
    <fieldset className="min-w-0 rounded-lg border border-border px-4 pb-3 pt-1">
      <legend className="px-2 text-sm font-semibold">
        {label}
        {required && <span className="required ml-1">*</span>}
      </legend>

      {fields}
    </fieldset>
  );
};

export default AccountInput;
