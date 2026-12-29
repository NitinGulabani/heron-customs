"use client";

import { forwardRef, useEffect, useImperativeHandle, useState } from "react";

import { ImageProps, ImageRef } from "./type";
import { Modal } from "../modal";
import { Icon } from "../icon";
import { defaultPreviewProps } from "./default";
import { RADIUS_MAP } from "./constant";

const DEFAULT_IMAGE_FALLBACK = "/images/fallback/default.png";

const MediaImage = forwardRef<ImageRef, ImageProps>(
  (
    {
      src,
      alt = "",
      className = "h-full w-full",
      radius = "md",
      preview = false,
      previewOverlay = true,
      error = "",
      style,
      onClick,
      title,
      previewProps,
      fullWidth = false,
    },
    ref,
  ) => {
    const [open, setOpen] = useState(false);

    const fallback = error || DEFAULT_IMAGE_FALLBACK;

    const [imageSrc, setImageSrc] = useState(src || fallback);

    const mergedPreview = {
      ...defaultPreviewProps,
      ...previewProps,
    };

    const radiusClass = RADIUS_MAP[radius];

    useEffect(() => {
      setImageSrc(src || fallback);
    }, [src, fallback]);

    useImperativeHandle(
      ref,
      () => ({
        openPreview: () => {
          if (preview) {
            setOpen(true);
          }
        },

        closePreview: () => {
          setOpen(false);
        },
      }),
      [preview],
    );

    const handleError = () => {
      if (imageSrc !== fallback) {
        setImageSrc(fallback);
      }
    };

    const handlePreview = () => {
      if (preview) {
        setOpen(true);
      }

      onClick?.();
    };

    const getAlignment = () => {
      const justifyMap = {
        left: "justify-start",
        center: "justify-center",
        right: "justify-end",
      };

      const alignMap = {
        top: "items-start",
        center: "items-center",
        bottom: "items-end",
      };

      return `${justifyMap[mergedPreview.horizontalAlignment || "center"]} ${alignMap[mergedPreview.verticleAlignment || "center"]}`;
    };
    const imageClasses = `${className} ${radiusClass}`;
    return (
      <>
        <div
          className={`group relative block h-full ${fullWidth ? "w-full" : "w-fit"} ${radiusClass}`}
        >
          <img
            src={imageSrc}
            height={50}
            width={50}
            alt={alt}
            className={imageClasses}
            style={style}
            onClick={handlePreview}
            title={title}
            onError={handleError}
          />

          {preview && previewOverlay && (
            <div
              className={`pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100 ${radiusClass}`}
            >
              <Icon icon="fullscreen" className="size-5 text-white" />
            </div>
          )}
        </div>

        {preview && open && (
          <Modal
            open={open}
            onClose={() => setOpen(false)}
            hideClose={true}
            classes="bg-black/80"
          >
            <div
              className={`flex h-full w-full ${mergedPreview.fullscreen ? "min-h-[90vh]" : ""} ${getAlignment()}`}
              onClick={() => setOpen(false)}
            >
              <img
                src={imageSrc}
                alt={alt}
                style={{
                  width: mergedPreview.width,
                  height: mergedPreview.height,
                  objectFit: "contain",
                }}
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </Modal>
        )}
      </>
    );
  },
);

MediaImage.displayName = "MediaImage";

export default MediaImage;
