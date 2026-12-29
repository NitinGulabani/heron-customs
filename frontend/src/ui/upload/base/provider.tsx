"use client";

import {
  ChangeEvent,
  DragEvent,
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ForwardedRef,
  type ReactElement,
} from "react";

import {
  useController,
  useFieldArray,
  type FieldValues,
} from "react-hook-form";

import { useTheme } from "@/ui/theme";

import { ImageEditor } from "@/ui/editor";

import UploadContext from "./context";

import type { UploadValue } from "@/ui/upload/type";
import type { UploadItem, UploadProviderProps, UploadRef } from "./type";

import { FileType } from "../type";
import { compressImage } from "./compress";

/*
 * ------------------------------------------------------------------------------
 * Provider
 * ------------------------------------------------------------------------------
 */

const UploadProviderInner = <TFieldValues extends FieldValues>(
  {
    children,
    target,
    name,
    control,
    onUpload: uploadCallback,
    onRemove: removeCallback,
    thumbnail,
  }: UploadProviderProps<TFieldValues>,
  ref: ForwardedRef<UploadRef>,
) => {
  const { upload } = useTheme();

  const {
    field: { value, onChange },
  } = useController({
    name,
    control,
  });

  const {
    field: { value: thumbnailValue, onChange: onThumbnailChange },
  } = useController({
    name: (thumbnail ?? `thumbnailId`) as any,
    control,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editingFile, setEditingFile] = useState<File | null>(null);

  const [isDragging, setIsDragging] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);

  const [replaceIndex, setReplaceIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const config = upload?.targets[target];

  if (!config) {
    throw new Error(`Upload configuration not found for target "${target}".`);
  }
  const fieldArrayName =
    config.limit === 1
      ? (`__upload_${name.replace(/\./g, "_")}` as never)
      : (name as never);

  const fieldArray = useFieldArray({
    control,
    name: fieldArrayName,
  });

  /*
   * ------------------------------------------------------------------------------
   * Existing value
   * ------------------------------------------------------------------------------
   */

  const uploadValues = useMemo<UploadValue[]>(() => {
    if (!value) {
      return [];
    }

    return Array.isArray(value) ? value : [value];
  }, [value]);

  const toUploadItem = useCallback((uploadValue: UploadValue): UploadItem => {
    return {
      id: Number(uploadValue.id),
      clientId: `${Date.now()}-${Math.random()}`,
      file: new File([], uploadValue.originalName ?? ""),
      preview: {
        url: uploadValue.url ?? "",
        filename: uploadValue.originalName ?? "",
      },
      progress: 100,
      status: "uploaded",
    };
  }, []);

  const [items, setItems] = useState<UploadItem[]>(() =>
    uploadValues.map((uploadValue) => ({
      id: Number(uploadValue.id),
      clientId: `${Date.now()}-${Math.random()}`,
      file: new File([], uploadValue.originalName ?? ""),
      preview: {
        url: uploadValue.url ?? "",
        filename: uploadValue.originalName ?? "",
      },
      progress: 100,
      status: "uploaded",
    })),
  );
  const persistedValues = useMemo(
    () => uploadValues.filter((uploadValue) => Number(uploadValue.id) > 0),
    [uploadValues],
  );

  /*
   * Keep previews in sync when form defaultValues hydrate after mount
   * (e.g. nested uploads inside field arrays). Do not clobber local picks.
   */
  useEffect(() => {
    setItems((previous) => {
      if (previous.some((item) => Number(item.id) < 0)) {
        return previous;
      }

      const nextKey = persistedValues
        .map(
          (value) =>
            `${Number(value.id)}:${value.url ?? ""}:${value.originalName ?? ""}`,
        )
        .join("|");
      const previousKey = previous
        .filter((item) => Number(item.id) > 0)
        .map(
          (item) =>
            `${Number(item.id)}:${item.preview.url ?? ""}:${item.preview.filename ?? ""}`,
        )
        .join("|");

      if (nextKey === previousKey) {
        return previous;
      }

      return persistedValues.map(toUploadItem);
    });
  }, [persistedValues, toUploadItem]);

  const normalizeUpload = useCallback((uploadData: any): UploadValue => {
    return {
      id: Number(uploadData.id),
      url: uploadData.url,
      originalName: uploadData.originalName,
    };
  }, []);

  /*
   * ------------------------------------------------------------------------------
   * Files
   * ------------------------------------------------------------------------------
   */

  const files = useMemo(
    () => items.filter((item) => Number(item.id) < 0).map((item) => item.file),
    [items],
  );
  const previews = useMemo(() => items.map((item) => item.preview), [items]);

  /*
   * ------------------------------------------------------------------------------
   * Choose
   * ------------------------------------------------------------------------------
   *
   * index = existing local item to replace.
   * undefined = add a new file.
   */

  const onChoose = useCallback((index?: number) => {
    console.log("onChoose:index", index);
    setReplaceIndex(index ?? null);
    fileInputRef.current?.click();
    console.log("file input clicked", fileInputRef);
  }, []);

  /*
   * ------------------------------------------------------------------------------
   * Edit
   * ------------------------------------------------------------------------------
   */

  const onEdit = useCallback((file: File) => {
    setEditingFile(file);
  }, []);

  /*
   * ------------------------------------------------------------------------------
   * Validation
   * ------------------------------------------------------------------------------
   */

  const validateFile = useCallback(
    (file: File) => {
      const fileType = file.type as FileType;

      if (file.size > config.maxSize) {
        setError(
          `File size must not exceed ${Math.round(config.maxSize / (1024 * 1024))} MB.`,
        );

        return false;
      }

      if (Array.isArray(config.allows) && !config.allows.includes(fileType)) {
        setError("Selected file type is not allowed.");

        return false;
      }

      return true;
    },
    [config],
  );

  /*
   * ------------------------------------------------------------------------------
   * Add files
   * ------------------------------------------------------------------------------
   *
   * Local files are stored in `items`.
   *
   * Temporary RHF values are also created so SortableField/useFieldArray
   * can control the ordering.
   *
   * No API call happens here.
   */

  const addFiles = useCallback(
    (selectedFiles: File[]) => {
      setError(null);
      console.log("selectedFiles", selectedFiles);

      if (!selectedFiles.length) {
        return;
      }

      const isSingle = config.limit === 1;

      // RHF is the source of truth for how many uploads already exist.
      const currentCount = isSingle ? 0 : uploadValues.length;
      const remainingLimit = Math.max(config.limit - currentCount, 0);

      console.log("current limit", currentCount);
      console.log("remains limit", remainingLimit);
      const filesToAdd = isSingle
        ? selectedFiles.slice(0, 1)
        : selectedFiles.slice(0, remainingLimit);
      console.log("files to add", filesToAdd);
      if (!filesToAdd.length) {
        setError("Maximum upload limit reached.");
        return;
      }

      const validFiles = filesToAdd.filter(validateFile);
      console.log("validFiles", validFiles);
      if (!validFiles.length) {
        return;
      }

      /*
       * Single upload replaces the current local item.
       */
      if (isSingle) {
        items.forEach((item) => {
          URL.revokeObjectURL(item.preview.url);
        });
      }

      const newItems: UploadItem[] = validFiles.map((file, index) => ({
        id: -(Date.now() + index),
        clientId: `${Date.now()}-${Math.random()}`,
        file,
        preview: {
          url: URL.createObjectURL(file),
          filename: file.name,
        },
        progress: 0,
        status: "pending",
      }));

      setItems((previous) =>
        isSingle ? newItems : [...previous, ...newItems],
      );

      console.log("items", newItems);
      /*
       * Temporary RHF values.
       */
      const temporaryValues: any[] = newItems.map((item) => ({
        id: item.id,
        clientId: item.clientId,
        url: item.preview.url,
        originalName: item.file.name,
      }));

      /*
       * First uploaded file becomes thumbnail by default.
       */
      if (!thumbnailValue && temporaryValues[0]?.id) {
        onThumbnailChange(Number(temporaryValues[0].id));
      }

      /*
       * Update RHF collection.
       */
      if (isSingle) {
        onChange(temporaryValues[0]);
      } else {
        fieldArray.append(temporaryValues);
      }

      return validFiles;
    },
    [
      config.limit,
      items,
      fieldArray,
      onChange,
      onThumbnailChange,
      thumbnailValue,
      uploadValues,
      validateFile,
    ],
  );
  const handleThumbnail = useCallback(
    (index: number) => {
      const selectedValue = uploadValues[index];

      if (!selectedValue?.id) {
        return;
      }

      onThumbnailChange(Number(selectedValue.id));
    },
    [onThumbnailChange, uploadValues],
  );
  /*
   * ------------------------------------------------------------------------------
   * Upload workflow
   * ------------------------------------------------------------------------------
   *
   * signature → S3 → status
   */

  const uploadFiles = useCallback(
    async (selectedFiles: File[]) => {
      if (!selectedFiles.length) {
        return true;
      }

      if (!upload?.api?.signature || !upload.api.upload || !upload.api.status) {
        setError("Upload API is not configured.");

        return false;
      }

      const previousValues = [...persistedValues];

      try {
        setError(null);

        /*
         * ------------------------------------------------------------------------
         * 1. Generate signatures
         * ------------------------------------------------------------------------
         */

        setIsGenerating(true);

        const signatureResponse: any = await upload.api.signature({
          target,
          files: selectedFiles,
        });

        setIsGenerating(false);

        const signatures: any = signatureResponse.data;

        /*
         * Signature already created Upload records.
         */

        const signatureValues: UploadValue[] = signatures.map(
          (signature: any, index: number) => ({
            id: Number(signature.id),
            originalName: selectedFiles[index]?.name,
          }),
        );

        const isSingle = config.limit === 1;

        const signatureValue: UploadValue | UploadValue[] = isSingle
          ? signatureValues[0]
          : [...persistedValues, ...signatureValues];

        onChange(signatureValue);

        /*
         * ------------------------------------------------------------------------
         * 2. Upload files to S3
         * ------------------------------------------------------------------------
         */

        setIsUploading(true);

        const uploadedSignatures = await upload.api.upload({
          target,
          files: selectedFiles,
          data: signatures,
        });

        setIsUploading(false);

        /*
         * ------------------------------------------------------------------------
         * 3. Check upload status
         * ------------------------------------------------------------------------
         */

        setIsCheckingStatus(true);

        const statusResponse: any = await upload.api.status(uploadedSignatures);

        setIsCheckingStatus(false);

        const result = statusResponse.data;

        const resultValues = Array.isArray(result) ? result : [result];
        const newValues = resultValues.map(normalizeUpload);

        /*
         * ------------------------------------------------------------------------
         * Replace temporary thumbnail ID with permanent upload ID
         * ------------------------------------------------------------------------
         */

        const thumbnailIndex = items.findIndex(
          (item) => Number(item.id) === Number(thumbnailValue),
        );

        if (thumbnailIndex !== -1 && newValues[thumbnailIndex]?.id) {
          onThumbnailChange(Number(newValues[thumbnailIndex].id));
        }

        /*
         * ------------------------------------------------------------------------
         * 4. Store final uploaded value in RHF
         * ------------------------------------------------------------------------
         */

        const finalValue: UploadValue | UploadValue[] = isSingle
          ? newValues[0]
          : [...persistedValues, ...newValues];

        onChange(finalValue);
        /*
         * ------------------------------------------------------------------------
         * 5. Notify consumer
         * ------------------------------------------------------------------------
         */

        newValues.forEach((data, index) => {
          const file = selectedFiles[index];

          if (!file) {
            return;
          }

          uploadCallback?.({
            file,
            data,
            target,
            form: {
              name,
              value: finalValue,
            },
          });
        });

        /*
         * ------------------------------------------------------------------------
         * 6. Update local items with permanent uploaded URL
         * ------------------------------------------------------------------------
         *
         * Do NOT remove the items here.
         *
         * The local item is responsible for displaying the preview.
         * Replace its temporary blob URL with the permanent URL returned
         * by upload.status.
         */

        setItems((previous: any) =>
          previous.map((item: UploadItem, index: number) => {
            const uploadedValue = newValues[index];

            if (!uploadedValue) {
              return {
                ...item,
                progress: 100,
                status: "uploaded",
              };
            }

            return {
              ...item,
              progress: 100,
              status: "uploaded",
              preview: {
                ...item.preview,
                url: uploadedValue.url,
              },
            };
          }),
        );

        /*
         * ------------------------------------------------------------------------
         * 7. Remove previous persisted upload
         * ------------------------------------------------------------------------
         */

        if (isSingle && previousValues[0]?.id) {
          const newValue = Array.isArray(result) ? result[0] : result;

          if (
            newValue?.id &&
            Number(previousValues[0].id) !== Number(newValue.id)
          ) {
            try {
              await removeCallback?.({
                id: Number(previousValues[0].id),
              });
            } catch {
              setError(
                "Upload succeeded, but the previous file could not be removed.",
              );
            }
          }
        }

        /*
         * ------------------------------------------------------------------------
         * 8. Upload + status completed successfully.
         * ------------------------------------------------------------------------
         *
         * Keep the uploaded items so the permanent URL can be displayed.
         * The form can now continue with create/update.
         */

        return true;
      } catch (uploadError) {
        setIsGenerating(false);
        setIsUploading(false);
        setIsCheckingStatus(false);

        setError(
          uploadError instanceof Error ? uploadError.message : "Upload failed.",
        );

        setItems((previous) =>
          previous.map((item) => ({
            ...item,
            status: "error",
          })),
        );

        return false;
      }
    },
    [
      config.limit,
      items,
      name,
      normalizeUpload,
      onChange,
      onThumbnailChange,
      persistedValues,
      removeCallback,
      target,
      thumbnailValue,
      upload,
      uploadCallback,
    ],
  );

  /*
   * ------------------------------------------------------------------------------
   * Image editor
   * ------------------------------------------------------------------------------
   */

  const handleImageApply = useCallback(
    async (file: File) => {
      if (!editingFile) {
        return;
      }

      setItems((previous) =>
        previous.map((item) => {
          if (item.file !== editingFile) {
            return item;
          }

          URL.revokeObjectURL(item.preview.url);

          return {
            ...item,
            file,
            preview: {
              url: URL.createObjectURL(file),
              filename: file.name,
            },
            progress: 0,
            status: "pending",
          };
        }),
      );

      setEditingFile(null);
    },
    [editingFile],
  );

  /*
   * ------------------------------------------------------------------------------
   * Replace local file
   * ------------------------------------------------------------------------------
   */

  const replaceFile = useCallback(
    (index: number, file: File) => {
      if (!validateFile(file)) {
        return;
      }

      setError(null);

      setItems((previous) => {
        const item = previous[index];

        if (!item) {
          return previous;
        }

        URL.revokeObjectURL(item.preview.url);

        const updated = [...previous];

        updated[index] = {
          ...item,
          file,
          preview: {
            url: URL.createObjectURL(file),
            filename: file.name,
          },
          progress: 0,
          status: "pending",
        };

        return updated;
      });
    },
    [validateFile],
  );

  /*
   * ------------------------------------------------------------------------------
   * Compress selected files
   * ------------------------------------------------------------------------------
   */

  const compressSelectedFile = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) {
      return file;
    }

    return compressImage(file);
  }, []);

  /*
   * ------------------------------------------------------------------------------
   * Process selected files
   * ------------------------------------------------------------------------------
   */

  const processSelectedFiles = useCallback(
    async (selectedFiles: File[]) => {
      if (!selectedFiles.length) {
        return;
      }

      const compressedFiles = await Promise.all(
        selectedFiles.map((file) => compressSelectedFile(file)),
      );

      const selectedFile = compressedFiles[0];

      if (replaceIndex !== null) {
        replaceFile(replaceIndex, selectedFile);

        setReplaceIndex(null);

        return;
      }

      // if (config.limit === 1 && selectedFile.type.startsWith("image/")) {
      //   setEditingFile(selectedFile);

      //   return;
      // }

      addFiles(compressedFiles);
    },
    [addFiles, compressSelectedFile, config.limit, replaceFile, replaceIndex],
  );

  /*
   * ------------------------------------------------------------------------------
   * File input
   * ------------------------------------------------------------------------------
   */

  const onFileChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const selectedFiles = Array.from(event.target.files ?? []);

      event.target.value = "";

      await processSelectedFiles(selectedFiles);
    },
    [processSelectedFiles],
  );

  /*
   * ------------------------------------------------------------------------------
   * Drag & Drop
   * ------------------------------------------------------------------------------
   */

  const onDragEnter = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();

    setIsDragging(true);
  }, []);

  const onDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();

    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();

    setIsDragging(false);
  }, []);

  const onDrop = useCallback(
    async (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();

      setIsDragging(false);

      const droppedFiles = Array.from(event.dataTransfer.files ?? []);

      await processSelectedFiles(droppedFiles);
    },
    [processSelectedFiles],
  );

  /*
   * ------------------------------------------------------------------------------
   * Public upload method
   * ------------------------------------------------------------------------------
   */

  const onUpload = useCallback(async () => {
    const pendingValues = uploadValues.filter((value) => Number(value.id) < 0);

    if (!pendingValues.length) {
      return true;
    }

    const pendingFiles = items
      .filter((item) =>
        pendingValues.some((value) => value.clientId === item.clientId),
      )
      .map((item) => item.file);

    if (!pendingFiles.length) {
      return true;
    }

    return uploadFiles(pendingFiles);
  }, [items, uploadFiles, uploadValues]);

  /*
   * ------------------------------------------------------------------------------
   * Expose upload() through ref
   * ------------------------------------------------------------------------------
   */

  useImperativeHandle(
    ref,
    () => ({
      upload: onUpload,
    }),
    [onUpload],
  );

  /*
   * ------------------------------------------------------------------------------
   * Remove
   * ------------------------------------------------------------------------------
   */

  const onRemove = useCallback(
    async (index?: number) => {
      /*
       * ------------------------------------------------------------------------
       * Remove all
       * ------------------------------------------------------------------------
       */

      if (index === undefined) {
        const valuesToRemove = [...persistedValues];

        items.forEach((item) => {
          URL.revokeObjectURL(item.preview.url);
        });

        setItems([]);

        onChange(config.limit === 1 ? null : []);
        onThumbnailChange(null);

        for (const uploadValue of valuesToRemove) {
          if (!uploadValue.id) {
            continue;
          }

          try {
            await removeCallback?.({
              id: Number(uploadValue.id),
            });
          } catch {
            setError("Files were removed locally, but server cleanup failed.");
          }
        }

        return;
      }

      /*
       * ------------------------------------------------------------------------
       * Selected upload
       * ------------------------------------------------------------------------
       */

      const removedValue = uploadValues[index];

      if (!removedValue) {
        return;
      }

      const removedId = Number(removedValue.id);
      const isRemovingThumbnail = Number(thumbnailValue) === removedId;

      /*
       * ------------------------------------------------------------------------
       * Existing persisted RHF upload
       * ------------------------------------------------------------------------
       */

      if (removedId > 0) {
        const nextValues = uploadValues.filter(
          (_, valueIndex) => valueIndex !== index,
        );

        const removedItem = items.find(
          (item) => item.preview.url === removedValue.url,
        );

        if (removedItem) {
          URL.revokeObjectURL(removedItem.preview.url);
        }

        setItems((previous) =>
          previous.filter((item) => item.preview.url !== removedValue.url),
        );

        onChange(config.limit === 1 ? null : nextValues);

        if (isRemovingThumbnail) {
          const nextThumbnail = nextValues[0]?.id;

          onThumbnailChange(nextThumbnail ? Number(nextThumbnail) : null);
        }

        try {
          await removeCallback?.({
            id: removedId,
          });
        } catch {
          setError("File was removed locally, but server cleanup failed.");
        }

        return;
      }

      /*
       * ------------------------------------------------------------------------
       * Local temporary upload
       * ------------------------------------------------------------------------
       */

      const localIndex = items.findIndex(
        (item) => item.preview.url === removedValue.url,
      );

      if (localIndex === -1) {
        return;
      }

      const removedItem = items.find((item) => Number(item.id) === removedId);

      if (removedItem) {
        URL.revokeObjectURL(removedItem.preview.url);
      }

      setItems((previous) =>
        previous.filter((item) => Number(item.id) !== removedId),
      );

      const nextValues = uploadValues.filter(
        (_, valueIndex) => valueIndex !== index,
      );

      onChange(config.limit === 1 ? null : nextValues);

      if (isRemovingThumbnail) {
        const nextThumbnail = nextValues[0]?.id;

        onThumbnailChange(nextThumbnail ? Number(nextThumbnail) : null);
      }
    },
    [
      config.limit,
      items,
      onChange,
      onThumbnailChange,
      persistedValues,
      removeCallback,
      thumbnailValue,
      uploadValues,
    ],
  );
  /*
   * ------------------------------------------------------------------------------
   * Progress
   * ------------------------------------------------------------------------------
   */

  const progress = useMemo(() => {
    if (!items.length) {
      return 0;
    }

    const total = items.reduce((sum, item) => sum + item.progress, 0);

    return Math.round(total / items.length);
  }, [items]);

  /*
   * ------------------------------------------------------------------------------
   * Cleanup
   * ------------------------------------------------------------------------------
   */

  useEffect(() => {
    return () => {
      items.forEach((item) => {
        URL.revokeObjectURL(item.preview.url);
      });
    };
  }, []);

  useEffect(() => {
    const preventDefault = (event: globalThis.DragEvent) => {
      event.preventDefault();
    };

    document.addEventListener("dragover", preventDefault);

    document.addEventListener("drop", preventDefault);

    return () => {
      document.removeEventListener("dragover", preventDefault);

      document.removeEventListener("drop", preventDefault);
    };
  }, []);

  /*
   * ------------------------------------------------------------------------------
   * Context
   * ------------------------------------------------------------------------------
   */

  const contextValue = useMemo(
    () => ({
      target,
      config,
      fieldArray,
      files,
      items,
      previews,
      uploadValues,
      thumbnailValue,
      handleThumbnail,
      isDragging,

      isGenerating,
      isUploading,
      isCheckingStatus,

      progress,
      error,

      onChoose,
      onFileChange,
      onEdit,

      onDragEnter,
      onDragOver,
      onDragLeave,
      onDrop,

      onUpload,
      onRemove,

      fileInputRef,
      name,
      control,
    }),
    [
      target,
      config,
      files,
      items,
      previews,
      uploadValues,
      thumbnailValue,
      handleThumbnail,
      isDragging,

      isGenerating,
      isUploading,
      isCheckingStatus,

      progress,
      error,

      onChoose,
      onFileChange,
      onEdit,

      onDragEnter,
      onDragOver,
      onDragLeave,
      onDrop,

      onUpload,
      onRemove,

      name,
      control,
      fieldArray,
    ],
  );

  /*
   * ------------------------------------------------------------------------------
   * Render
   * ------------------------------------------------------------------------------
   */

  return (
    <UploadContext.Provider value={contextValue as any}>
      {children}

      {editingFile && (
        <ImageEditor
          file={editingFile}
          onCancel={() => setEditingFile(null)}
          onApply={handleImageApply}
        />
      )}
    </UploadContext.Provider>
  );
};

/*
 * ------------------------------------------------------------------------------
 * Generic forwardRef
 * ------------------------------------------------------------------------------
 */

const UploadProvider = forwardRef(UploadProviderInner) as <
  TFieldValues extends FieldValues,
>(
  props: UploadProviderProps<TFieldValues> & React.RefAttributes<UploadRef>,
) => ReactElement;

export default UploadProvider;
