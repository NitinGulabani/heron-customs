import { Icon } from "@/ui/icon";

import { EMPTY_STATE_MAP } from "./constant";
import { EmptyStateProps } from "./type";

const EmptyPickerState = ({ variant, onChoose, isDragging = false }: EmptyStateProps) => {
  const { icon, label, description } = EMPTY_STATE_MAP[variant];

  return (
    <div
      className={`empty-picker-state ${isDragging ? "empty-picker-state-dragging" : ""}`}
      onClick={(event) => {
        event.stopPropagation();
        onChoose();
      }}
    >
      <div className="empty-picker-icon">
        <Icon icon={isDragging ? "cloudUpload" : icon} className="empty-picker-icon-symbol" />
      </div>

      <div className="empty-picker-content">
        <h3 className="empty-picker-title">{isDragging ? "Drop your file here" : label}</h3>

        <p className="empty-picker-description">{isDragging ? "Release to add the file" : description}</p>

        {!isDragging && (
          <div className="empty-picker-browse">
            <Icon icon="upload" className="size-4" />
            <span>Click to browse</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmptyPickerState;
