import { Button, IconButton } from "@/ui/button";

import { ICON_MAP } from "./constant";
import { UploadPickerActionsProps } from "./type";

const PickerActions = ({ variant, hasFiles, loading, onChoose, onUpload, onRemove }: UploadPickerActionsProps) => {
  return (
    <div className="flex items-center">
      <IconButton
        title="Choose"
        className="text-warning hover:text-warning/70"
        icon={ICON_MAP[variant]}
        onClick={() => onChoose()}
        disabled={loading}
      />

      {/* <IconButton
        title="Upload"
        className="text-success hover:text-success/70"
        icon="cloudUpload"
        onClick={onUpload}
        disabled={!hasFiles || loading}
      /> */}

      {hasFiles && !loading && <IconButton title="Remove All" className="text-error hover:text-error/70" icon="trash" onClick={onRemove} />}
    </div>
  );
};

export default PickerActions;
