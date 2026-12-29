"use client";

import { Amount, Discount, Tax } from "@/components/toolkit";

import { SummaryInformationProps } from "./type";

const SummaryInformation = ({
  data,
  roundOff = false,
  discountLabel = "Discount",
}: SummaryInformationProps) => {
  return (
    <div className="flex justify-end">
      <div className="w-full max-w-xs space-y-3 rounded-md border border-border p-4">
        <p className="text-sm font-semibold">Summary</p>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <Amount type="subtotal" data={data} className="font-medium" />
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">{discountLabel}</span>
          <span className="font-medium">
            - <Discount data={data} format />
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Tax</span>
          <Tax data={data} format className="font-medium" />
        </div>

        <div className="flex items-center justify-between border-t border-border pt-3">
          <span className="font-semibold">Grand Total</span>
          <Amount
            data={data}
            roundOff={roundOff}
            className="text-lg font-semibold text-primary"
          />
        </div>
      </div>
    </div>
  );
};

export default SummaryInformation;
