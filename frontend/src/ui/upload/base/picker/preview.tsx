"use client";

import { IconButton } from "@/ui/button";
import { Icon } from "@/ui/icon";
import { Image } from "@/ui/image";

import { UploadVariant } from "../../enum";

import type { SinglePreviewProps, UploadPreviewProps } from "./type";
import { useUploadContext } from "../hook";
import { Drag } from "@/ui/sortable-field";

const SinglePreview = ({
  variant,
  item,
  loading = false,
}: SinglePreviewProps) => {
  const { file, preview } = item;

  const { onChoose, onRemove, onEdit, uploadValues, config } =
    useUploadContext();

  const isImage = variant === UploadVariant.IMAGE;
  const isVideo = variant === UploadVariant.VIDEO;
  const isFile = Number(item?.id) < 0;

  const currentValue = uploadValues[0];

  const handleChoose = () => {
    if (loading) return;

    onChoose(0);
  };

  const handleEdit = () => {
    if (loading || !isImage || !file) return;

    onEdit(file);
  };

  const handleRemove = () => {
    if (loading) return;

    onRemove(0);
  };

  const handleMediaClick = (event: React.MouseEvent) => {
    event.stopPropagation();
  };

  return (
    <div className="upload-preview single-upload-preview">
      {/* Media */}
      <div className="upload-preview-media-wrapper" onClick={handleMediaClick}>
        {isImage && (
          <Image
            src={preview.url}
            alt={preview.filename ?? file.name}
            title={file.name}
            preview
            className="upload-preview-media"
            fullWidth
          />
        )}

        {isVideo && (
          <video
            src={preview.url}
            className="upload-preview-media"
            controls
            preload="metadata"
          />
        )}

        {!isImage && !isVideo && (
          <div className="upload-preview-document">
            <div className="upload-preview-document-icon-wrapper">
              <Icon icon="file" className="upload-preview-document-icon" />
            </div>

            <div className="upload-preview-document-info">
              <span className="upload-preview-document-name" title={file.name}>
                {file.name}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Top Actions */}
      <div className="upload-preview-top-actions">
        <div className="upload-preview-top-left" />

        <div className="upload-preview-top-right">
          {isImage && isFile && (
            <IconButton
              type="button"
              icon="crop"
              title="Crop image"
              size="sm"
              onClick={handleEdit}
              disabled={loading}
              className="theme-primary"
            />
          )}

          <IconButton
            type="button"
            icon="trash"
            title="Remove"
            size="sm"
            onClick={handleRemove}
            disabled={loading}
            className="theme-danger"
          />
        </div>
      </div>

      {/* Bottom Information */}
      <div className="upload-preview-bottom">
        <div className="upload-preview-file-info">
          <div className="upload-preview-file-icon">
            <IconButton
              type="button"
              icon="upload"
              title="Choose another file"
              size="lg"
              onClick={handleChoose}
              disabled={loading}
              className="theme-info"
            />
          </div>

          <div className="upload-preview-file-details">
            <span className="upload-preview-file-name" title={file.name}>
              {file.name}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const UploadPreview = ({
  variant,
  item,
  onUpload,
  loading = false,
  index = 0,
  remove,
}: UploadPreviewProps) => {
  const { file, preview } = item;

  const {
    onChoose,
    onRemove,
    onEdit,
    thumbnailValue,
    handleThumbnail,
    uploadValues,
    config,
  } = useUploadContext();

  const currentValue = uploadValues[index];

  const isThumbnail = Number(thumbnailValue) === Number(currentValue?.id);

  const isImage = variant === UploadVariant.IMAGE;
  const isVideo = variant === UploadVariant.VIDEO;
  const isFile = Number(item?.id) < 0;

  const handleChoose = () => {
    onChoose(index);
  };

  const handleEdit = () => {
    if (!isImage || !file) return;

    onEdit(file);
  };

  const handleUpload = () => {
    if (loading) return;

    onUpload?.();
  };

  const handleThumbnailClick = () => {
    handleThumbnail(index);
  };

  const handleRemove = () => {
    if (remove) {
      remove(index);
      return;
    }

    onRemove(index);
  };

  return (
    <div className="upload-preview">
      {/* Media */}
      <div className="upload-preview-media-wrapper">
        {isImage && (
          <Image
            src={preview.url}
            alt={preview.filename ?? file.name}
            title={file.name}
            preview
            className="upload-preview-media"
            fullWidth
          />
        )}

        {isVideo && (
          <video
            src={preview.url}
            className="upload-preview-media"
            controls
            preload="metadata"
          />
        )}

        {!isImage && !isVideo && (
          <div className="upload-preview-document">
            <div className="upload-preview-document-icon-wrapper">
              <Icon
                icon="file"
                className="upload-preview-document-icon"
                onClick={handleChoose}
              />
            </div>

            <div className="upload-preview-document-info">
              <span className="upload-preview-document-name" title={file.name}>
                {file.name}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Top Actions */}
      <div className="upload-preview-top-actions">
        <div className="upload-preview-top-left">
          {config.limit > 1 && <Drag />}
        </div>

        <div className="upload-preview-top-right">
          {isImage && isFile && (
            <IconButton
              type="button"
              icon="crop"
              title="Crop image"
              size="sm"
              onClick={handleEdit}
              disabled={loading}
              className="theme-primary"
            />
          )}

          <IconButton
            type="button"
            icon="trash"
            title="Remove"
            size="sm"
            onClick={handleRemove}
            disabled={loading}
            className="theme-danger"
          />
        </div>
      </div>

      {/* Bottom Information */}
      <div className="upload-preview-bottom">
        <div className="upload-preview-file-info">
          <div className="upload-preview-file-icon">
            <IconButton
              type="button"
              icon="upload"
              title="Choose another file"
              size="lg"
              onClick={handleChoose}
              disabled={loading}
              className="theme-info"
            />
          </div>

          <div className="upload-preview-file-details">
            <span className="upload-preview-file-name" title={file.name}>
              {file.name}
            </span>
          </div>

          <IconButton
            type="button"
            icon={isThumbnail ? "starFilled" : "star"}
            title={isThumbnail ? "Thumbnail" : "Set as thumbnail"}
            size="sm"
            disabled={loading}
            onClick={handleThumbnailClick}
          />
        </div>
      </div>
    </div>
  );
};

export default UploadPreview;
export { SinglePreview };
