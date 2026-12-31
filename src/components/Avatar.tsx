import React from "react";
import { getInitialsAvatarDataUrl } from "@/lib/format";

interface AvatarProps {
  src?: string | null;
  name: string;
  size?: number;
  className?: string;
}

export function Avatar({ src, name, size = 120, className = "" }: AvatarProps) {
  const imageUrl = src && src.trim().length > 0 ? src : getInitialsAvatarDataUrl(name);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imageUrl}
      alt={`${name}'s profile photo`}
      width={size}
      height={size}
      className={`block object-cover border border-[#6699cc] bg-[#eef4fb] ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
