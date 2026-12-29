"use client";

import { useState } from "react";
import type { AvatarProps } from "./type";
import { SIZE_MAP } from "./constant";
import { DEFAULT_AVATAR_COLOR, AVATAR_COLOR_MAP } from "./constant";
import { Tooltip } from "../tooltip";
import { Image } from "../image";
const getInitials = (name?: string) => {
  if (!name) return "?";
  const parts = name.trim().split(" ");
  return parts.length === 1 ? parts[0][0]?.toUpperCase() : `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const Avatar = ({ src, alt = "Avatar", name, size = "md", rounded = true, className = "", onClick, title }: AvatarProps) => {
  const [error, setError] = useState(false);

  const getAvatarColor = (name?: string) => {
    if (!name) return DEFAULT_AVATAR_COLOR;
    const firstChar = name.trim()[0]?.toUpperCase();
    return AVATAR_COLOR_MAP[firstChar] || DEFAULT_AVATAR_COLOR;
  };
  const showImage = src && !error;
  const shapeClass = rounded ? "rounded-full" : "rounded-lg";
  const { bg, text } = !showImage ? getAvatarColor(name) : { bg: "bg-transparent", text: "" };
  return (
    <Tooltip content={title}>
      <div
        className={`flex items-center justify-center font-semibold overflow-hidden select-none
  ${SIZE_MAP[size]} ${shapeClass} ${className}
  ${bg} ${text}`}
      >
        {showImage ? (
          <Image src={src} alt={alt} className={`rounded-full ${SIZE_MAP[size]}`} onClick={onClick} title={title} />
        ) : (
          <span className="text-xl">{getInitials(name)}</span>
        )}
      </div>
    </Tooltip>
  );
};

export default Avatar;
