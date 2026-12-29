import { ItemType } from "@/types/item";
import { Image } from "@/ui/image";
import { Option } from "@/ui/input";

const ItemOption = (option: Option) => {
  const item = option.data as ItemType | undefined;

  if (!item) {
    return option.label ?? "";
  }

  return (
    <div className="flex min-w-0 items-center gap-3 py-1">
      <div className="size-10 shrink-0 overflow-hidden rounded-md">
        <Image
          src={item.thumbnail?.url ?? ""}
          alt={item.name ?? ""}
          className="size-full object-cover"
          radius="xs"
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">
          {item.name}(₹{Number(item.price ?? 0).toFixed(2)})
        </div>

        <div className="flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
          {item.sku && <span>SKU: {item.sku}</span>}

          {item?.unit?.code && <span>Unit: {item.unit.code}</span>}

          {item.hsnCode && <span>HSN: {item.hsnCode}</span>}
        </div>
      </div>
    </div>
  );
};

const ItemValue = (option?: Option) => {
  if (!option) {
    return <span className="text-muted-foreground">Select item</span>;
  }
  return <span className="truncate">{option?.label}</span>;
};

export { ItemOption, ItemValue };
