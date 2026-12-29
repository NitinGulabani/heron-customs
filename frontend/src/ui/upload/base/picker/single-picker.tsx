import { UploadVariant } from "../../enum";

import EmptyPickerState from "./empty-picker";
import UploadItemStatus from "./upload-status";
import UploadPreview, { SinglePreview } from "./preview";
import { UploadPickerProps } from "./type";

const SinglePicker = ({
  variant,
  items,
  fileRef,
  loading = false,
  isDragging = false,
  onChoose,
  onChange,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  onUpload,
}: UploadPickerProps) => {
  const item = items[0];

  const isMedia =
    variant === UploadVariant.IMAGE || variant === UploadVariant.VIDEO;

  const handleChoose = () => {
    if (!loading) {
      onChoose();
    }
  };

  return (
    <div
      className={`single-picker ${
        isMedia ? "single-picker-media" : ""
      } ${isDragging ? "single-picker-dragging" : ""}`}
      onClick={item ? undefined : handleChoose}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <input ref={fileRef} type="file" hidden onChange={onChange} />

      {item ? (
        <div className="single-picker-preview">
          <div className="single-picker-preview-content">
            <SinglePreview
              variant={variant}
              item={item}
              loading={loading}
              onChoose={handleChoose}
            />

            <UploadItemStatus item={item} />
          </div>
        </div>
      ) : (
        <EmptyPickerState
          variant={variant}
          onChoose={onChoose}
          isDragging={isDragging}
        />
      )}
    </div>
  );
};

export default SinglePicker;
