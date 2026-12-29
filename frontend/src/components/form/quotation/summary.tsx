import { Switch } from "@/ui/input";

import { Amount, Discount, Tax } from "@/components/toolkit";

import { QuotationSummaryProps } from "./type";

const QuotationSummary = ({
  data,
  roundOff = false,
  control,
}: QuotationSummaryProps) => {
  return (
    <div className="flex justify-end">
      <div className="w-full max-w-sm space-y-3 rounded-md border border-border p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <Amount type="subtotal" data={data} className="font-medium" />
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Discount</span>
          <span className="font-medium">
            - <Discount data={data} format />
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Tax</span>
          <Tax data={data} format className="font-medium" />
        </div>

        <div className="flex items-center justify-between gap-4 text-sm">
          <span className="whitespace-nowrap text-muted-foreground">Round Off</span>
          <div className="shrink-0 [&_.switch-wrapper]:w-auto">
            <Switch name="isRoundOff" control={control} />
          </div>
        </div>

        <div className="border-t border-border pt-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Grand Total</span>
            <Amount
              data={data}
              roundOff={roundOff}
              className="text-lg font-semibold"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuotationSummary;
