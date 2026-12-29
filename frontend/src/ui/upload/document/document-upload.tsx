
import { InputError } from "../../input/error";
import { useUploadContext } from "../base/hook";
import { UploadPicker } from "../base/picker";

const DocumentUpload = () => {
  const {
    error,
    config,
    files,
    items,
    isDragging,
    isGenerating,
    isUploading,
    isCheckingStatus,
    progress,
    onChoose,
    onFileChange,
    onDragEnter,
    onDragOver,
    onDragLeave,
    onDrop,
    onUpload,
    onRemove,
    fileInputRef,
    name,
    control,
    fieldArray,
  } = useUploadContext();

  const { variant, limit } = config;

  const multiple = limit > 1;
  const isLoading = isGenerating || isUploading || isCheckingStatus;

  return (
    <>
      <UploadPicker
        variant={variant}
        files={files}
        items={items}
        fileRef={fileInputRef}
        multiple={multiple}
        loading={isLoading}
        progress={progress}
        isDragging={isDragging}
        onChoose={onChoose}
        onChange={onFileChange}
        onDragEnter={onDragEnter}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onUpload={onUpload}
        onRemove={onRemove}
        name={name}
        control={control}
        fieldArray={fieldArray}
      />

      {error && <InputError error={error} />}
    </>
  );
};

export default DocumentUpload;
