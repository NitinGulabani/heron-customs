import { getLabel } from "./helper";
import { TITLE_MAP } from "./constant";
import { UploadPickerHeaderProps } from "./type";
import { Badge } from "@/ui/badge";

const PickerHeader = ({ variant, count, multiple }: UploadPickerHeaderProps) => {
  return (
    <div>
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold">{TITLE_MAP[variant]}</h2>

        {multiple && <Badge label={`${count} Files`} />}
      </div>

      <p className="text-sm text-neutral-400">Manage and upload {getLabel(variant, multiple)}.</p>
    </div>
  );
};

export default PickerHeader;
