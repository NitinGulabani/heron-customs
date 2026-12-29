"use client";

import { Icon } from "@/ui";
import { Switch } from "@/ui/input";

import { useWatch } from "react-hook-form";
import { ItemImageItemProps } from "./type";

const ItemImageItem = ({ name, index, control }: ItemImageItemProps) => {
  const image = useWatch({
    control,
    name: `${name}.${index}`,
  });

  const thumbnailId = useWatch({
    control,
    name: "thumbnailId",
  });

  return (
    <>
      <div className="flex min-w-0 items-center justify-center">
        {image?.url ? (
          <div className="h-16 w-16 overflow-hidden rounded-md border border-neutral-600/30">
            <img src={image.url} alt={image.originalName ?? "Item image"} className="h-full w-full object-cover" />
          </div>
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-md border border-neutral-600/30">
            <Icon icon="image" className="size-6 opacity-40" />
          </div>
        )}
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{image?.originalName ?? "Image"}</p>
      </div>

      <div className="flex items-center justify-center">
        <Switch name="thumbnailId" control={control} value={image?.id} />
      </div>
    </>
  );
};

export default ItemImageItem;
