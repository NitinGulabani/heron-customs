import { Badge } from "@/ui";

import { DeliveryStatus } from "@/enums/webhook";
import { formatInZone } from "@/lib/formatter";
import { DeliveryType } from "@/types/webhook";

const describe = ({ status, attempts }: DeliveryType) => {
  if (status === DeliveryStatus.DONE) return { label: "Delivered", variant: "success" } as const;
  if (status === DeliveryStatus.FAILED) return { label: "Failed", variant: "error" } as const;
  if (attempts > 0) return { label: "Trying again", variant: "warning" } as const;
  return { label: "Waiting", variant: "default" } as const;
};

const DeliveryStatusBadge = ({ delivery }: { delivery: DeliveryType }) => (
  <Badge {...describe(delivery)} />
);

type LastDeliveryProps = { delivery: DeliveryType | null; zone?: string };

const LastDelivery = ({ delivery, zone }: LastDeliveryProps) => {
  if (!delivery) return <>Nothing sent yet</>;

  return (
    <div className="space-y-1">
      <span className="flex flex-wrap items-center gap-2">
        <DeliveryStatusBadge delivery={delivery} />
        {formatInZone(delivery.createdAt, zone)}
      </span>
      {delivery.lastError && <p className="text-xs text-danger">{delivery.lastError}</p>}
    </div>
  );
};

export { DeliveryStatusBadge, LastDelivery };
